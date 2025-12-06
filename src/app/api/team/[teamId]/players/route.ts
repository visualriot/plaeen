import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const prisma = db;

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

    if (isNaN(teamId)) {
      return NextResponse.json(
        { error: "Invalid team ID", code: "INVALID_PARAM" },
        { status: 422 }
      );
    }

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
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error fetching team players:", errorMessage);
    return NextResponse.json(
      { error: "Failed to fetch team players", code: "FETCH_FAILED" },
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

    if (isNaN(teamId)) {
      return NextResponse.json(
        { error: "Invalid team ID", code: "INVALID_PARAM" },
        { status: 422 }
      );
    }

    try {
      const newPlayer = await prisma.teamUser.create({
        data: {
          teamId,
          userId,
          status: "pending", // Set the status as 'pending' initially
        },
      });

      return NextResponse.json(newPlayer, { status: 201 });
    } catch (dbError) {
      const errorMessage =
        dbError instanceof Error ? dbError.message : String(dbError);

      if (errorMessage.includes("Unique constraint")) {
        return NextResponse.json(
          { error: "User is already in this team", code: "DUPLICATE_PLAYER" },
          { status: 409 }
        );
      }

      throw dbError;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error adding player:", errorMessage);
    return NextResponse.json(
      { error: "Failed to add player", code: "ADD_FAILED" },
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

    if (isNaN(teamId)) {
      return NextResponse.json(
        { error: "Invalid team ID", code: "INVALID_PARAM" },
        { status: 422 }
      );
    }

    const { status } = await req.json();

    if (!status) {
      return NextResponse.json(
        { error: "Status is required", code: "MISSING_FIELDS" },
        { status: 422 }
      );
    }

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
    } catch (dbError) {
      const errorMessage =
        dbError instanceof Error ? dbError.message : String(dbError);

      if (errorMessage.includes("not found")) {
        return NextResponse.json(
          { error: "Player not found in this team", code: "PLAYER_NOT_FOUND" },
          { status: 404 }
        );
      }

      throw dbError;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error updating player status:", errorMessage);

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update player status", code: "UPDATE_FAILED" },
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
