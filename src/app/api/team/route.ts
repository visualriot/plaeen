import { NextRequest, NextResponse } from "next/server";
import {
  auth,
  prisma,
  rateLimiter,
  rateLimitResponse,
  withValidation,
} from "@/lib/api";
import { logger } from "@/lib/utils/logger";
import {
  CreateTeamSchema,
  UpdateTeamSchema,
  type CreateTeamInput,
  type UpdateTeamInput,
} from "@/lib/middleware/validationSchemas";
import { ValidatedRequest } from "@/lib/middleware/validation";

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
    logger.error("Error fetching teams", { error: errorMessage });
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
async function postHandler(
  req: ValidatedRequest<CreateTeamInput>
): Promise<NextResponse> {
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

    const { name, avatar } = req.validatedData;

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
    logger.error("Error creating team", { error: errorMessage });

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

export const POST = withValidation(CreateTeamSchema, postHandler);

// PUT: Update a Team belonging to a User --------------------------------------------------------
async function putHandler(
  req: ValidatedRequest<UpdateTeamInput>
): Promise<NextResponse> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { teamId, teamName, image } = req.validatedData;

    // Verify team ownership
    const team = await prisma.team.findUnique({
      where: { id: teamId },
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
      where: { id: teamId },
      data: updateData,
    });

    return NextResponse.json(updatedTeam, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("Error updating team", { error: errorMessage });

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

export const PUT = withValidation(UpdateTeamSchema, putHandler);
