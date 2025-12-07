import { NextRequest, NextResponse } from "next/server";
import { auth, prisma } from "@/lib/api";
import { logger } from "@/lib/utils/logger";

interface Params {
  teamId: string;
  sessionId: string;
}

type Props = {
  params: Promise<Params>;
};

// ✅ **GET: Retrieve all game sessions for a specific team** ------------------------------------------------------------------------------------------------
export async function GET(req: NextRequest, props: Props) {
  const params = await props.params;
  const { teamId, sessionId } = params;

  if (!teamId || !sessionId) {
    return NextResponse.json(
      { error: "Invalid teamId or sessionId" },
      { status: 400 }
    );
  }

  try {
    const { auth } = await import("@/auth");
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ✅ OPTIMIZATION: Only fetch userId for permission check
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
      select: { userId: true },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json(
        { error: "No team found for this user" },
        { status: 404 }
      );
    }

    // ✅ OPTIMIZATION: Use select to fetch only needed fields
    const gameSessions = await prisma.gameSession.findMany({
      where: {
        teamId: parseInt(teamId, 10),
      },
      select: {
        id: true,
        gameId: true,
        gameName: true,
        backgroundImage: true,
        genres: true,
        platforms: true,
        rating: true,
        teamId: true,
        availability: true,
      },
    });

    return NextResponse.json(gameSessions || [], { status: 200 });
  } catch (error) {
    logger.error("Error fetching team or game sessions", {
      error: String(error),
    });
    return NextResponse.json(
      { error: "Failed to fetch team or game sessions" },
      { status: 500 }
    );
  }
}

// ✅ **POST: Add a new game to the team's schedule**
export async function POST(req: NextRequest, props: Props) {
  const params = await props.params;
  const { teamId, sessionId } = params;

  if (!teamId || !sessionId) {
    return NextResponse.json(
      { error: "Invalid teamId or sessionId" },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();

    const newGame = await prisma.gameSession.create({
      data: {
        teamId: parseInt(teamId, 10),
        gameId: body.gameId,
        gameName: body.gameName,
        backgroundImage: body.backgroundImage || "",
        genres: body.genres || [],
        platforms: body.platforms || [],
        rating: body.rating ?? null,
      },
    });

    return NextResponse.json(
      { message: "Game added successfully", game: newGame },
      { status: 201 }
    );
  } catch (error) {
    logger.error("Error adding game to team", { error: String(error) });
    return NextResponse.json(
      { error: "Failed to add game to team schedule" },
      { status: 500 }
    );
  }
}
