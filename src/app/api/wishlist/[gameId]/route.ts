import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth";

const prisma = new PrismaClient();

// REMOVE GAME FROM WISH LIST (DELETE) --------------------------------------------------------------
export async function DELETE(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = await req.json();
    const { gameId } = body;
    const userId = session?.user.id; // Get userId from session for security

    if (!gameId) {
      return NextResponse.json({ error: "Missing gameId" }, { status: 400 });
    }

    // Convert gameId to integer if necessary
    const parsedGameId = parseInt(gameId, 10);
    if (isNaN(parsedGameId)) {
      return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
    }

    // Remove game from wishlist for this user
    await prisma.favouritedGame.deleteMany({
      where: { userId, gameId: parsedGameId },
    });

    return NextResponse.json(
      { message: "Game removed from wishlist" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error removing game from wishlist:", error);
    return NextResponse.json(
      { error: "Failed to remove game from wishlist" },
      { status: 500 }
    );
  }
}
