import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Retrieve Team by ID
export async function GET(req: Request) {
  // Extract `id` from the URL
  const id = new URL(req.url).pathname.split('/').slice(-1)[0];
  const teamId = parseInt(id, 10);

  if (isNaN(teamId)) {
    return NextResponse.json({ error: 'Invalid team ID' }, { status: 400 });
  }

  try {
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    return NextResponse.json(team);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch team data' }, { status: 500 });
  }
}

// PUT: Update a Team
export async function PUT(req: Request) {
  // Extract `id` from the URL
  const id = new URL(req.url).pathname.split('/').slice(-1)[0];
  const teamId = parseInt(id, 10);

  if (isNaN(teamId)) {
    return NextResponse.json({ error: 'Invalid team ID' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { teamName, image } = body;

    if (!teamName) {
      return NextResponse.json({ error: 'Team name is required' }, { status: 400 });
    }

    const updateData: { teamName: string; image?: string } = { teamName };
    if (image) {
      updateData.image = image;
    }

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

// DELETE: Remove a Team
export async function DELETE(req: Request) {
  // Extract `id` from the URL
  const id = new URL(req.url).pathname.split('/').slice(-1)[0];
  const teamId = parseInt(id, 10);

  if (isNaN(teamId)) {
    return NextResponse.json({ error: 'Invalid team ID' }, { status: 400 });
  }

  try {
    const deletedTeam = await prisma.team.delete({
      where: { id: teamId },
    });

    return NextResponse.json(deletedTeam, { status: 200 });
  } catch (error) {
    console.error('Error deleting team:', error);
    return NextResponse.json({ error: 'Failed to delete team' }, { status: 500 });
  }
}
