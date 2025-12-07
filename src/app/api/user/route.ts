import { NextResponse, NextRequest } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  validateImageBase64,
  validateStringField,
} from "@/lib/utils/imageValidation";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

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
    console.error("Error fetching user:", errorMessage);
    return NextResponse.json(
      {
        error: "Failed to fetch user profile",
        code: "FETCH_FAILED",
      },
      { status: 500 }
    );
  }
}

// POST: Update the logged-in user's data
export async function POST(req: Request) {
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

    const body = await req.json(); // Parse the incoming request body
    const { name, image } = body;

    // Validate name if provided
    if (name) {
      const nameValidation = validateStringField(name, "username", 25);
      if (!nameValidation.valid) {
        return NextResponse.json(
          { error: nameValidation.error },
          { status: 400 }
        );
      }

      // ✅ OPTIMIZATION: Check uniqueness only if name is different from current
      // Fetch current user to compare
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

    // Validate image if provided (avatar is optional)
    if (image) {
      // Check if image is a data URL and validate size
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

      const imageValidation = validateImageBase64(image, "avatar");
      if (!imageValidation.valid) {
        return NextResponse.json(
          { error: imageValidation.error },
          { status: 400 }
        );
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
    console.error("Error updating user:", errorMessage);

    // Distinguish between different error types
    if (errorMessage.includes("Unique constraint failed")) {
      return NextResponse.json(
        { error: "Username is already taken", code: "DUPLICATE_USERNAME" },
        { status: 409 }
      );
    }

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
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
