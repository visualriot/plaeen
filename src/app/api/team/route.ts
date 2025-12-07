import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  validateImageBase64,
  validateStringField,
} from "@/lib/utils/imageValidation";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

// GET: Retrieve details for a specific team by its ID --------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // ✅ OPTIMIZATION: Query teams directly instead of through user relation
    const teams = await prisma.team.findMany({
      where: { userId },
      select: {
        id: true,
        teamName: true,
        image: true,
      },
    });

    return NextResponse.json(teams, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error fetching teams:", errorMessage);
    return NextResponse.json(
      {
        error: "Failed to fetch user teams",
        code: "FETCH_TEAMS_FAILED",
      },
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

    const userId = session.user.id;

    // ✅ SECURITY: Rate limit team creation (10 per minute per user)
    const { isLimited, retryAfter } = rateLimiter.check(
      `team-post:${userId}`,
      10,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    const body = await req.json();
    const { name, avatar } = body;

    // Validate input
    if (!name || !avatar || !userId) {
      return NextResponse.json(
        { error: "Team name and avatar are required", code: "MISSING_FIELDS" },
        { status: 422 }
      );
    }

    // Validate team name
    const teamNameValidation = validateStringField(name, "Team Name", 30);
    if (!teamNameValidation.valid) {
      return NextResponse.json(
        { error: teamNameValidation.error, code: "VALIDATION_FAILED" },
        { status: 422 }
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
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error creating team:", errorMessage);

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    if (errorMessage.includes("Unique constraint")) {
      return NextResponse.json(
        { error: "Team name already exists", code: "DUPLICATE_TEAM_NAME" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create team", code: "CREATE_FAILED" },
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
        { error: "Team ID and Team Name are required", code: "MISSING_FIELDS" },
        { status: 422 }
      );
    }

    // Verify team ownership
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
    });

    if (!team) {
      return NextResponse.json(
        { error: "Team not found", code: "TEAM_NOT_FOUND" },
        { status: 404 }
      );
    }

    if (team.userId !== userId) {
      return NextResponse.json(
        {
          error: "You do not have permission to update this team",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    // Update team
    const updateData: { teamName: string; image?: string } = { teamName };
    if (image) updateData.image = image;

    const updatedTeam = await prisma.team.update({
      where: { id: parseInt(teamId, 10) },
      data: updateData,
    });

    return NextResponse.json(updatedTeam, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error updating team:", errorMessage);

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    if (errorMessage.includes("Unique constraint")) {
      return NextResponse.json(
        { error: "Team name already exists", code: "DUPLICATE_TEAM_NAME" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update team", code: "UPDATE_FAILED" },
      { status: 500 }
    );
  }
}
