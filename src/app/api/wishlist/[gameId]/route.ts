import { NextResponse } from "next/server";
import {
  auth,
  prisma,
  rateLimiter,
  rateLimitResponse,
  withValidation,
} from "@/lib/api";
import { logger } from "@/lib/utils/logger";
import { z } from "zod";
import { ValidatedRequest } from "@/lib/middleware/validation";

const RemoveFromWishlistSchema = z.object({
  gameId: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val)),
});

type RemoveFromWishlistInput = z.infer<typeof RemoveFromWishlistSchema>;

// REMOVE GAME FROM WISH LIST (DELETE) --------------------------------------------------------------
export const DELETE = withValidation(RemoveFromWishlistSchema, deleteHandler);

async function deleteHandler(req: ValidatedRequest<RemoveFromWishlistInput>) {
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
    const { gameId } = req.validatedData;

    // Remove game from wishlist for this user
    const result = await prisma.favouritedGame.deleteMany({
      where: { userId, gameId },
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
    logger.error("Error removing game from wishlist", { error: errorMessage });

    return NextResponse.json(
      { error: "Failed to remove game from wishlist", code: "DELETE_FAILED" },
      { status: 500 }
    );
  }
}
