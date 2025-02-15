import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface Params {
  userId: string;
  teamId: string;
}

// GET: Retrieve details for a specific team by its ID
export async function GET(req: Request, context: { params: Params }) {
  const { params } = context;
  const { userId, teamId } = await params;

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

    console.log("Team found:", team, { status: 200 });
    return NextResponse.json(team, { status: 200 });
  } catch (error) {
    console.error("Error fetching team:", error);
    return NextResponse.json(
      { error: "Failed to fetch team" },
      { status: 500 }
    );
  }
}

// PUT: Update a Team belonging to a User
export async function PUT(req: Request) {
  try {
    // Extract teamId from the URL
    const url = new URL(req.url);
    const teamId = parseInt(url.pathname.split("/").pop() || "", 10);

    if (isNaN(teamId)) {
      return NextResponse.json({ error: "Invalid Team ID" }, { status: 400 });
    }

    // Parse request body
    const { userId, teamName, image } = await req.json();

    if (!userId || !teamName) {
      return NextResponse.json(
        { error: "User ID and Team Name are required" },
        { status: 400 }
      );
    }

    // Verify team ownership
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team || String(team.userId) !== String(userId)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Update team
    const updateData: { teamName: string; image?: string } = { teamName };
    if (image) updateData.image = image;

    const updatedTeam = await prisma.team.update({
      where: { id: teamId },
      data: updateData,
    });

    return NextResponse.json(updatedTeam, { status: 200 });
  } catch (error: any) {
    console.error("Error updating team:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to update team" },
      { status: 500 }
    );
  }
}

interface Params {
  userId: string;
  teamId: string;
}

// DELETE: Remove a Team belonging to a User
// export async function DELETE(req: Request) {
export async function DELETE(req: NextRequest, { params }: { params: Params }) {
  const teamId = parseInt(params.teamId, 10);
  console.log("DELETE request received with params:", params);
  const { userId } = await req.json();

  const url = new URL(req.url);
  // const teamId = parseInt(url.pathname.split("/").slice(-1)[0], 10);
  // const { userId } = await req.json();

  if (isNaN(teamId) || !userId) {
    return NextResponse.json(
      { error: "Team ID and User ID are required" },
      { status: 400 }
    );
  }

  try {
    // Verify the team belongs to this user
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const deletedTeam = await prisma.team.delete({
      where: { id: teamId },
    });

    return NextResponse.json(deletedTeam, { status: 200 });
  } catch (error) {
    console.error("Error deleting team:", error);
    return NextResponse.json(
      { error: "Failed to delete team" },
      { status: 500 }
    );
  }
}
