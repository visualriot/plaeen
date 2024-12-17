// app/api/create-team/route.ts

import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// POST request handler for creating a team
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, avatar, userId } = body;

    console.log("Received Payload:", { name, avatar, userId });

    // Validate input
<<<<<<< HEAD
    if (!name || !avatar || !userId) {
      return NextResponse.json({ error: 'Team name, avatar, and userId are required' }, { status: 400 });
=======
    if (!name || !avatar) {
      return NextResponse.json(
        { error: "Team name and avatar are required" },
        { status: 400 }
      );
>>>>>>> origin/main
    }

    // Create a new team in the database
    const newTeam = await prisma.team.create({
      data: {
        teamName: name,
        image: avatar,
        userId: userId,
      },
    });

    // Return the newly created team as the response
    return NextResponse.json(newTeam, { status: 200 });
  } catch (error) {
    console.error("Error creating team:", error);
    return NextResponse.json(
      { error: "Failed to create team" },
      { status: 500 }
    );
  }
}
