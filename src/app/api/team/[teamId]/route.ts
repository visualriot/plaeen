import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  validateImageBase64,
  validateStringField,
} from "@/lib/utils/imageValidation";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

interface Params {
  teamId: string;
}

type Props = {
  params: Promise<Params>;
};

// GET: information about the specific team -------------------------------------------------------------------------------------------------------------------
export async function GET(req: Request, props: Props) {
  const params = await props.params;
  const { teamId } = params;

  if (!teamId) {
    return NextResponse.json(
      { error: "Team ID is required", code: "MISSING_PARAM" },
      { status: 422 }
    );
  }

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // ✅ OPTIMIZATION: Only fetch userId for permission check, not entire team
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
      select: { userId: true, id: true, teamName: true, image: true },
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
          error: "You do not have permission to access this team",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    return NextResponse.json(team, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error fetching team:", errorMessage);
    return NextResponse.json(
      { error: "Failed to fetch team", code: "FETCH_FAILED" },
      { status: 500 }
    );
  }
}

// PUT: Update a Team belonging to a User -------------------------------------------------------------------------------------------------------------------------------------
export async function PUT(req: NextRequest, props: Props) {
  const params = await props.params;
  const { teamId } = params;

  if (!teamId) {
    return NextResponse.json(
      { error: "Team ID is required", code: "MISSING_PARAM" },
      { status: 422 }
    );
  }

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ✅ SECURITY: Rate limit team updates (15 per minute per user)
    const { isLimited, retryAfter } = rateLimiter.check(
      `team-put:${userId}`,
      15,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    // Parse request body
    const { teamName, image } = await req.json();

    if (!teamName) {
      return NextResponse.json(
        { error: "Team Name is required", code: "MISSING_FIELDS" },
        { status: 422 }
      );
    }

    // Validate team name
    const teamNameValidation = validateStringField(teamName, "Team Name", 50);
    if (!teamNameValidation.valid) {
      return NextResponse.json(
        { error: teamNameValidation.error, code: "VALIDATION_FAILED" },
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
    const updateData: { teamName: string; image?: string } = {
      teamName: teamName.trim(),
    };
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

// DELETE: Remove a Team belonging to a User --------------------------------------------------------------------------------------------------------------------------
export async function DELETE(req: NextRequest, props: Props) {
  const params = await props.params;
  const { teamId } = params;

  if (!teamId) {
    return NextResponse.json(
      { error: "Team ID is required", code: "MISSING_PARAM" },
      { status: 422 }
    );
  }

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ✅ SECURITY: Rate limit team deletions (5 per minute per user)
    const { isLimited, retryAfter } = rateLimiter.check(
      `team-delete:${userId}`,
      5,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    // Verify the team belongs to this user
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
          error: "You do not have permission to delete this team",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    const deletedTeam = await prisma.team.delete({
      where: { id: parseInt(teamId, 10) },
    });

    return NextResponse.json(deletedTeam, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error deleting team:", errorMessage);
    return NextResponse.json(
      { error: "Failed to delete team", code: "DELETE_FAILED" },
      { status: 500 }
    );
  }
}
