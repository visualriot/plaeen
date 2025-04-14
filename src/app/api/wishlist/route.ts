import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";

const prisma = new PrismaClient();

// GET: Fetch all games from wish list for the current user (GET method) -------------------------------------------------------------------------
export async function GET(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // Query the favourited games for the given userId
    const favouritedGames = await prisma.favouritedGame.findMany({
      where: { userId },
    });

    return NextResponse.json(favouritedGames, { status: 200 });
  } catch (error) {
    console.error("Error fetching favourited games:", error);
    return NextResponse.json(
      { error: "Failed to fetch favourited games" },
      { status: 500 }
    );
  }
}

// ADD GAME TO WISH LIST (POST) -----------------------------------------------------------------------
export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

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
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Convert gameId to integer if necessary
    const parsedGameId = parseInt(gameId, 10);
    const parsedTeamId = parseInt(teamId, 10);

    // Check if the game is already in wishlist for this user
    const existingFavourite = await prisma.favouritedGame.findFirst({
      where: { userId, gameId: parsedGameId },
    });

    if (existingFavourite) {
      return NextResponse.json(
        { error: "Game already in wishlist" },
        { status: 400 }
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
    console.error("Error adding game to wishlist:", error);
    return NextResponse.json(
      { error: "Failed to add game to wishlist" },
      { status: 500 }
    );
  }
}
