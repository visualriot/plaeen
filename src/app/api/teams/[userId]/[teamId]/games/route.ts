import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// interface Params {
//   userId: string;
//   teamId: string;
// }

// GET: Retrieve details for a specific team by its ID
// export async function GET(req: NextRequest, { params }: { params: Params }) {
//   const { userId, teamId } = params;
export async function GET(
  request: NextRequest,
  context: {
    params: {
      userId: string;
      teamId: string;
    };
  }
) {
  const { userId, teamId } = await context.params;

  if (!userId || !teamId) {
    return NextResponse.json(
      { error: "Invalid userId or teamId" },
      { status: 400 }
    );
  }

  try {
    // Fetch only teams where the userId matches the logged-in user's ID
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json(
        { error: "No team found for this user" },
        { status: 404 }
      );
    }

    const gameSessions = await prisma.gameSession.findMany({
      where: {
        teamId: parseInt(teamId, 10),
        team: {
          userId: userId,
        },
      },
    });

    if (!gameSessions || gameSessions.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(gameSessions, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error fetching team or game sessions:", error.message);
    } else {
      console.error("Unexpected error:", error);
    }

    return NextResponse.json(
      { error: "Failed to fetch team or game sessions" },
      { status: 500 }
    );
  }
}

// POST: Add a game to a team's schedule
// export async function POST(
//   request: NextRequest,
//   context: {
//     params: {
//       userId: string;
//       teamId: string;
//     };
//   }
// ) {
//   const { userId, teamId } = await context.params;
//   // export async function POST(req: NextRequest, { params }: { params: Params }) {
//   //   const { userId, teamId } = params;
//   // export async function POST(req: NextRequest, context: { params: Params }) {
//   //   const { params } = context;
//   //   const { userId, teamId } = await params;

//   const body = await request.json(); // parse the request body for game details
//   console.log("Request body:", body);
//   const {
//     gameId,
//     gameName,
//     backgroundImage,
//     genres,
//     platforms,
//     rating,
//     availability,
//   } = body;

//   if (!gameId || !gameName) {
//     return NextResponse.json(
//       { error: "Missing required fields" },
//       { status: 400 }
//     );
//   }

//   try {
//     // Check if the game is already associated with the team
//     const existingGame = await prisma.gameSession.findFirst({
//       where: {
//         teamId: parseInt(teamId, 10),
//         gameId,
//         team: {
//           userId: userId,
//         },
//       },
//     });

//     if (existingGame) {
//       return NextResponse.json(
//         { error: "Game already exists for this team" },
//         { status: 409 }
//       );
//     }

//     // Add the new game to the team's schedule
//     const newGameSession = await prisma.gameSession.create({
//       data: {
//         gameId,
//         gameName,
//         backgroundImage,
//         genres,
//         platforms,
//         rating,
//         teamId: parseInt(teamId, 10),
//         availability,
//       },
//     });

//     console.log("Game added to team schedule:", newGameSession);

//     return NextResponse.json(newGameSession, { status: 201 });
//   } catch (error) {
//     console.error("Error adding game to team schedule:", error);
//     return NextResponse.json({ error: "Failed to add game" }, { status: 500 });
//   }
// }
