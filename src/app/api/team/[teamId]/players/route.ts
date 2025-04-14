import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth"; // Adjust the import path as necessary

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const teamId = parseInt(
      new URL(req.url).pathname.split("/").slice(-2, -1)[0],
      10
    );

    const teamPlayers = await prisma.teamUser.findMany({
      where: { teamId },
      include: {
        user: {
          // Include user details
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
    console.error("Error fetching team players:", error);
    return NextResponse.json(
      { error: "Failed to fetch team players" },
      { status: 500 }
    );
  }
}

// POST: Add a player to the team
export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    const teamId = parseInt(
      new URL(req.url).pathname.split("/").slice(-2, -1)[0],
      10
    );

    const newPlayer = await prisma.teamUser.create({
      data: {
        teamId,
        userId,
        status: "pending", // Set the status as 'pending' initially
      },
    });

    return NextResponse.json(newPlayer, { status: 201 });
  } catch (error) {
    console.error("Error adding player:", error);
    return NextResponse.json(
      { error: "Failed to add player" },
      { status: 500 }
    );
  }
}

// PUT: Update player status in the team
export async function PUT(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    const teamId = parseInt(
      new URL(req.url).pathname.split("/").slice(-2, -1)[0],
      10
    );

    const { status } = await req.json();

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
    console.error("Error updating player status:", error);
    return NextResponse.json(
      { error: "Failed to update player status" },
      { status: 500 }
    );
  }
}

// confirmed players ----------------------------------------------------------
// export async function POST(req: Request) {
//   try {
// const session = await auth();

// if (!session?.user?.id) {
//   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
// }

// const userId = session.user.id; // Get userId from session for security
//     const { teamId } = await req.json();

//     if (!teamId || !userId) {
//       return NextResponse.json(
//         { error: "Team ID and User ID are required" },
//         { status: 400 }
//       );
//     }

//     // Update player's status to confirmed
//     const updatedPlayer = await prisma.teamUser.update({
//       where: {
//         teamId_userId: {
//           teamId: parseInt(teamId),
//           userId: userId,
//         },
//       },
//       data: {
//         status: "confirmed",
//       },
//     });

//     return NextResponse.json(updatedPlayer, { status: 200 });
//   } catch (error) {
//     console.error("Error confirming player:", error);
//     return NextResponse.json(
//       { error: "Failed to confirm player" },
//       { status: 500 }
//     );
//   }
// }
