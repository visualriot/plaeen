import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  validateImageBase64,
  validateStringField,
} from "@/lib/utils/imageValidation";

const prisma = db;

// GET: Retrieve details for a specific team by its ID --------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // Fetch teams associated with the user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        teams: {
          select: {
            id: true,
            teamName: true,
            image: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user.teams, { status: 200 });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}

// CREATE TEAM (POST) -----------------------------------------------------------------------
export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    const body = await req.json();
    const { name, avatar } = body;

    // Validate input
    if (!name || !avatar || !userId) {
      return NextResponse.json(
        { error: "Team name, avatar, and userId are required" },
        { status: 400 }
      );
    }

    // Validate team name
    const teamNameValidation = validateStringField(name, "Team Name", 30);
    if (!teamNameValidation.valid) {
      return NextResponse.json(
        { error: teamNameValidation.error },
        { status: 400 }
      );
    }

    // Create a new team
    const newTeam = await prisma.team.create({
      data: {
        teamName: name.trim(),
        image: avatar,
        userId: userId, // Link the team to the user
      },
    });

    return NextResponse.json(newTeam, { status: 201 });
  } catch (error) {
    console.error("Error creating team:", error);

    // Log error details more explicitly
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Stack trace:", error.stack);
    } else {
      console.error("Unknown error type:", error);
    }

    return NextResponse.json(
      { error: "Failed to create team", details: error },
      { status: 500 }
    );
  }
}

// PUT: Update a Team belonging to a User --------------------------------------------------------
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // Parse request body
    const body = await req.json();
    const { teamId, teamName, image } = body;

    if (!teamId || !teamName) {
      return NextResponse.json(
        { error: "Team ID and Team Name are required" },
        { status: 400 }
      );
    }

    // Verify team ownership
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Update team
    const updateData: { teamName: string; image?: string } = { teamName };
    if (image) updateData.image = image;

    const updatedTeam = await prisma.team.update({
      where: { id: parseInt(teamId, 10) },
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
