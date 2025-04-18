import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, avatar, userId } = body;

    console.log("Received Payload:", { name, avatar, userId });

    // Validate input
    if (!name || !avatar || !userId) {
      return NextResponse.json({ error: 'Team name, avatar, and userId are required' }, { status: 400 });
    }

    // Create a new team
    const newTeam = await prisma.team.create({
      data: {
        teamName: name,
        image: avatar,
        userId: userId, // Link the team to the user
      },
    });

    return NextResponse.json(newTeam, { status: 201 });
  } catch (error) {
    console.error("Error creating team:", error);
  
    // Log error details more explicitly
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Stack trace:", error.stack);
    } else {
      console.error("Unknown error type:", error);
    }
  
    return NextResponse.json(
      { error: "Failed to create team", details: error },
      { status: 500 }
    );
  }
  
}
