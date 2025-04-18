import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Handle POST (add to favourites)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, gameId, gameName, backgroundImage, genres, platforms, rating, teamId, team } = body;

    // Validate required fields
    if (!userId || !gameId || !gameName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Convert gameId to integer if necessary
    const parsedGameId = parseInt(gameId, 10);
    const parsedTeamId = parseInt(teamId, 10);

    // Check if the game is already in favourites for this user
    const existingFavourite = await prisma.favouritedGame.findFirst({
      where: { userId, gameId: parsedGameId },
    });

    if (existingFavourite) {
      return NextResponse.json({ error: 'Game already in favourites' }, { status: 400 });
    }

    // Add game to favourites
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
    console.error('Error adding game to favourites:', error);
    return NextResponse.json({ error: 'Failed to add game to favourites' }, { status: 500 });
  }
}

// Handle DELETE (remove from favourites)
export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { userId, gameId } = body;

    // Check if required fields are provided
    if (!userId || !gameId) {
      return NextResponse.json({ error: 'Missing userId or gameId' }, { status: 400 });
    }

    // Convert gameId to integer if necessary
    const parsedGameId = parseInt(gameId, 10);

    // Remove game from favourites for this user
    await prisma.favouritedGame.deleteMany({
      where: { userId, gameId: parsedGameId },
    });

    return NextResponse.json({ message: 'Game removed from favourites' }, { status: 200 });
  } catch (error) {
    console.error('Error removing game from favourites:', error);
    return NextResponse.json({ error: 'Failed to remove game from favourites' }, { status: 500 });
  }
}

