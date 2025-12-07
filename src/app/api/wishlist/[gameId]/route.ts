import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

// REMOVE GAME FROM WISH LIST (DELETE) --------------------------------------------------------------
export async function DELETE(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  // ✅ SECURITY: Rate limit wishlist deletions (30 per minute per user)
  const { isLimited, retryAfter } = rateLimiter.check(
    `wishlist-delete:${userId}`,
    30,
    60
  );

  if (isLimited) {
    return rateLimitResponse(retryAfter);
  }

  try {
    const body = await req.json();
    const { gameId } = body;

    if (!gameId) {
      return NextResponse.json(
        { error: "Game ID is required", code: "MISSING_FIELDS" },
        { status: 422 }
      );
    }

    // Convert gameId to integer if necessary
    const parsedGameId = parseInt(gameId, 10);
    if (isNaN(parsedGameId)) {
      return NextResponse.json(
        { error: "Invalid game ID format", code: "INVALID_PARAM" },
        { status: 422 }
      );
    }

    // Remove game from wishlist for this user
    const result = await prisma.favouritedGame.deleteMany({
      where: { userId, gameId: parsedGameId },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Game not found in your wishlist", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Game removed from wishlist" },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error removing game from wishlist:", errorMessage);

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to remove game from wishlist", code: "DELETE_FAILED" },
      { status: 500 }
    );
  }
}
