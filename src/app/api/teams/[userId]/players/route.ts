import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Fetch all players for a team
export async function GET(req: Request) {
  // Extract `id` from the URL
  const teamId = parseInt(new URL(req.url).pathname.split('/').slice(-2, -1)[0], 10);

  try {
    const teamPlayers = await prisma.teamUser.findMany({
      where: { teamId },
      include: {
        user: { // Include user details
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    console.log("Fetched team users: ", teamPlayers);
    return NextResponse.json(teamPlayers);
  } catch (error) {
    console.error('Error fetching team players:', error);
    return NextResponse.json({ error: 'Failed to fetch team players' }, { status: 500 });
  }
}

// POST: Add a player to the team
export async function POST(req: Request) {
  // Extract `id` from the URL
  const teamId = parseInt(new URL(req.url).pathname.split('/').slice(-2, -1)[0], 10);
  const { userId } = await req.json();

  try {
    const newPlayer = await prisma.teamUser.create({
      data: {
        teamId,
        userId,
        status: 'pending', // Set the status as 'pending' initially
      },
    });

    return NextResponse.json(newPlayer, { status: 201 });
  } catch (error) {
    console.error('Error adding player:', error);
    return NextResponse.json({ error: 'Failed to add player' }, { status: 500 });
  }
}

// PUT: Update player status in the team
export async function PUT(req: Request) {
  // Extract `id` from the URL
  const teamId = parseInt(new URL(req.url).pathname.split('/').slice(-2, -1)[0], 10);
  const { userId, status } = await req.json();

  try {
    const updatedPlayer = await prisma.teamUser.update({
      where: {
        teamId_userId: { teamId, userId }, // Update based on teamId and userId composite key
      },
      data: {
        status, // Update the status of the player
      },
    });

    return NextResponse.json(updatedPlayer, { status: 200 });
  } catch (error) {
    console.error('Error updating player status:', error);
    return NextResponse.json({ error: 'Failed to update player status' }, { status: 500 });
  }
}
