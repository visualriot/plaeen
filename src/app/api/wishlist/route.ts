import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  rateLimiter,
  getClientIp,
  rateLimitResponse,
} from "@/lib/utils/rateLimit";

const prisma = db;

// GET: Fetch all games from wish list for the current user (GET method) -------------------------------------------------------------------------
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
    console.error("Error fetching favourited games:", errorMessage);
    return NextResponse.json(
      { error: "Failed to fetch wishlist", code: "FETCH_FAILED" },
      { status: 500 }
    );
  }
}

// ADD GAME TO WISH LIST (POST) -----------------------------------------------------------------------
export async function POST(req: Request) {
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

    const body = await req.json();
    const {
      gameId,
      gameName,
      backgroundImage,
      genres,
      platforms,
      rating,
      teamId,
      team,
    } = body;

    // Validate required fields
    if (!userId || !gameId || !gameName) {
      return NextResponse.json(
        { error: "Game ID and name are required", code: "MISSING_FIELDS" },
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

    const parsedTeamId = parseInt(teamId, 10);

    // Check if the game is already in wishlist for this user
    const existingFavourite = await prisma.favouritedGame.findFirst({
      where: { userId, gameId: parsedGameId },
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
        gameId: parsedGameId,
        gameName,
        backgroundImage,
        genres,
        platforms,
        rating,
        teamId: parsedTeamId,
        team,
      },
    });

    return NextResponse.json(favouritedGame, { status: 201 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error adding game to wishlist:", errorMessage);

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to add game to wishlist", code: "ADD_FAILED" },
      { status: 500 }
    );
  }
}
