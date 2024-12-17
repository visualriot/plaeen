import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Retrieve details for a specific team by its ID
export async function GET(req: Request, { params }: { params: { userId: string } }) {
  const { userId } = params;

  try {
    // Fetch only teams where the userId matches the logged-in user's ID
    const teams = await prisma.team.findMany({
      where: { userId: userId }, // Filter teams by userId
    });

    if (!teams || teams.length === 0) {
      return NextResponse.json({ error: "No teams found for this user" }, { status: 404 });
    }

    return NextResponse.json(teams, { status: 200 });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json({ error: "Failed to fetch teams" }, { status: 500 });
  }
}

// PUT: Update a Team belonging to a User
export async function PUT(req: Request) {
  const url = new URL(req.url);
  const teamId = parseInt(url.pathname.split('/').slice(-1)[0], 10);
  const { userId, teamName, image } = await req.json();

  if (isNaN(teamId) || !userId) {
    return NextResponse.json({ error: 'Team ID and User ID are required' }, { status: 400 });
  }

  try {
    // Verify the team belongs to this user
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const updateData: { teamName: string; image?: string } = { teamName };
    if (image) updateData.image = image;

    const updatedTeam = await prisma.team.update({
      where: { id: teamId },
      data: updateData,
    });

    return NextResponse.json(updatedTeam, { status: 200 });
  } catch (error) {
    console.error('Error updating team:', error);
    return NextResponse.json({ error: 'Failed to update team' }, { status: 500 });
  }
}

// DELETE: Remove a Team belonging to a User
export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const teamId = parseInt(url.pathname.split('/').slice(-1)[0], 10);
  const { userId } = await req.json();

  if (isNaN(teamId) || !userId) {
    return NextResponse.json({ error: 'Team ID and User ID are required' }, { status: 400 });
  }

  try {
    // Verify the team belongs to this user
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const deletedTeam = await prisma.team.delete({
      where: { id: teamId },
    });

    return NextResponse.json(deletedTeam, { status: 200 });
  } catch (error) {
    console.error('Error deleting team:', error);
    return NextResponse.json({ error: 'Failed to delete team' }, { status: 500 });
  }
}
