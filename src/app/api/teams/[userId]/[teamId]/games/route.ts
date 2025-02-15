import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface Params {
  userId: string;
  teamId: string;
}

type Props = {
  params: Promise<Params>;
};

// GET: Retrieve details for a specific team by its ID
export async function GET(req: NextRequest, props: Props) {
  const params = await props.params;
  const { userId, teamId } = params;
  // const { params } = context;
  // const { userId, teamId } = await params;

  if (!userId || !teamId) {
    return NextResponse.json(
      { error: "Invalid userId or teamId" },
      { status: 400 }
    );
  }

  try {
    // Fetch only teams where the userId matches the logged-in user's ID
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json(
        { error: "No team found for this user" },
        { status: 404 }
      );
    }

    const gameSessions = await prisma.gameSession.findMany({
      where: {
        teamId: parseInt(teamId, 10),
        team: {
          userId: userId,
        },
      },
    });

    if (!gameSessions || gameSessions.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(gameSessions, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error fetching team or game sessions:", error.message);
    } else {
      console.error("Unexpected error:", error);
    }

    return NextResponse.json(
      { error: "Failed to fetch team or game sessions" },
      { status: 500 }
    );
  }
}
