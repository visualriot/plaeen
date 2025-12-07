import { NextResponse } from "next/server";
import {
  auth,
  prisma,
  rateLimiter,
  rateLimitResponse,
  withValidation,
} from "@/lib/api";
import { logger } from "@/lib/utils/logger";
import {
  AddToWishlistSchema,
  type AddToWishlistInput,
} from "@/lib/middleware/validationSchemas";
import { ValidatedRequest } from "@/lib/middleware/validation";

// GET: Fetch all games from wish list for the current user (GET method)
export async function GET(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // ✅ OPTIMIZATION: Add select to only fetch necessary fields
    const favouritedGames = await prisma.favouritedGame.findMany({
      where: { userId },
      select: {
        id: true,
        gameId: true,
        gameName: true,
        backgroundImage: true,
        genres: true,
        platforms: true,
        rating: true,
      },
    });

    return NextResponse.json(favouritedGames, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("Error fetching favourited games", { error: errorMessage });
    return NextResponse.json(
      { error: "Failed to fetch wishlist", code: "FETCH_FAILED" },
      { status: 500 }
    );
  }
}

// ADD GAME TO WISH LIST (POST) -----------------------------------------------------------------------
export const POST = withValidation(AddToWishlistSchema, postHandler);

async function postHandler(req: ValidatedRequest<AddToWishlistInput>) {
  try {
    // ✅ SECURITY: Rate limit wishlist modifications (20 per minute per user)
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { isLimited, retryAfter } = rateLimiter.check(
      `wishlist-post:${userId}`,
      20,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    const { gameId, gameName, backgroundImage, genres, teamId } =
      req.validatedData;

    // Check if the game is already in wishlist for this user
    const existingFavourite = await prisma.favouritedGame.findFirst({
      where: { userId, gameId },
    });

    if (existingFavourite) {
      return NextResponse.json(
        {
          error: "Game is already in your wishlist",
          code: "DUPLICATE_WISHLIST",
        },
        { status: 409 }
      );
    }

    // Add game to wishlist
    const favouritedGame = await prisma.favouritedGame.create({
      data: {
        userId,
        gameId,
        gameName,
        backgroundImage: backgroundImage || null,
        genres: genres || [],
        platforms: [],
        rating: null,
        teamId: teamId || null,
      },
    });

    return NextResponse.json(favouritedGame, { status: 201 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error("Error adding game to wishlist", { error: errorMessage });

    return NextResponse.json(
      { error: "Failed to add game to wishlist", code: "ADD_FAILED" },
      { status: 500 }
    );
  }
}
