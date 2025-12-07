import { NextResponse, NextRequest } from "next/server";
import {
  auth,
  prisma,
  rateLimiter,
  rateLimitResponse,
  withValidation,
} from "@/lib/api";
import { logger } from "@/lib/utils/logger";
import {
  UpdateUserSchema,
  type UpdateUserInput,
} from "@/lib/middleware/validationSchemas";
import { ValidatedRequest } from "@/lib/middleware/validation";

// GET: Retrieve details for the logged-in user
export async function GET(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        image: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("Error fetching user", { error: errorMessage });
    return NextResponse.json(
      {
        error: "Failed to fetch user profile",
        code: "FETCH_FAILED",
      },
      { status: 500 }
    );
  }
}

// POST: Update the logged-in user's data (with automatic request validation)
export const POST = withValidation(UpdateUserSchema, postHandler);

async function postHandler(req: ValidatedRequest<UpdateUserInput>) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ✅ SECURITY: Rate limit user profile updates (15 per minute per user)
    const { isLimited, retryAfter } = rateLimiter.check(
      `user-post:${userId}`,
      15,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    const { name, image } = req.validatedData;

    // Validate name if provided
    if (name) {
      // ✅ OPTIMIZATION: Check uniqueness only if name is different from current
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true },
      });

      // Only check for duplicates if the name is actually changing
      if (currentUser?.name !== name.trim()) {
        const existingUser = await prisma.user.findFirst({
          where: {
            name: name.trim(),
            id: { not: userId }, // Exclude current user
          },
          select: { id: true }, // Only need to check existence
        });

        if (existingUser) {
          return NextResponse.json(
            { error: "Username is already taken" },
            { status: 409 }
          );
        }
      }
    }

    // Validate image size if provided (avatar is optional)
    if (image) {
      const dataUrlMatch = image.match(/^data:([a-zA-Z0-9/-]+);base64,(.*)$/);
      if (dataUrlMatch) {
        const base64Data = dataUrlMatch[2];
        // Base64 encoded data is roughly 33% larger than original
        const estimatedSizeBytes = (base64Data.length * 3) / 4;
        const estimatedSizeMB = estimatedSizeBytes / (1024 * 1024);

        if (estimatedSizeMB > 2) {
          return NextResponse.json(
            { error: "Avatar image must be less than 2MB" },
            { status: 400 }
          );
        }
      }
    }

    // Update the user's name and avatar in the database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name: name ? name.trim() : null,
        image: image || null,
      },
    });

    return NextResponse.json(updatedUser, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("Error updating user", { error: errorMessage });

    // Distinguish between different error types
    if (errorMessage.includes("Unique constraint failed")) {
      return NextResponse.json(
        { error: "Username is already taken", code: "DUPLICATE_USERNAME" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to update user profile",
        code: "UPDATE_FAILED",
      },
      { status: 500 }
    );
  }
}
