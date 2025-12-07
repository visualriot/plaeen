import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

interface Params {
  teamId: string;
}

type Props = {
  params: Promise<Params>;
};

// Create a new game session for a team -------------------------------------------------------------------------------------------------------------------------------------
export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ✅ SECURITY: Rate limit game session creation (20 per minute per user)
    const { isLimited, retryAfter } = rateLimiter.check(
      `session-post:${userId}`,
      20,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    const body = await request.json();
    const {
      gameId,
      gameName,
      backgroundImage,
      genres,
      platforms,
      rating,
      teamId,
      availability,
    } = body;

    // Ensure that all required fields are present
    if (!gameId || !gameName || !teamId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Parse the teamId if it's a string or array
    const parsedTeamId = Array.isArray(teamId)
      ? parseInt(teamId[0], 10)
      : parseInt(teamId, 10);

    // Create a new game session
    const newSession = await prisma.gameSession.create({
      data: {
        gameId: parseInt(gameId, 10), // Ensure gameId is an integer
        gameName,
        backgroundImage: backgroundImage || "",
        genres: genres || [], // Make sure genres is an array of strings
        platforms: platforms || [], // Make sure platforms is an array of strings
        rating: rating || 0,
        teamId: parsedTeamId, // Ensure teamId is an integer
        availability: availability || {}, // Ensure availability is an object
      },
    });

    return NextResponse.json(newSession, { status: 201 });
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 }
    );
  }
}

// ✅ **GET: Retrieve all game sessions for a specific team** ------------------------------------------------------------------------------------------------
export async function GET(req: Request, props: Props) {
  const params = await props.params;
  const { teamId } = params;

  if (!teamId) {
    return NextResponse.json({ error: "Invalid teamId" }, { status: 400 });
  }

  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // ✅ OPTIMIZATION: Only fetch userId field from team, not entire team
    const team = await prisma.team.findUnique({
      where: { id: parseInt(teamId, 10) },
      select: { userId: true },
    });

    if (!team || team.userId !== userId) {
      return NextResponse.json(
        { error: "No team found for this user" },
        { status: 404 }
      );
    }

    // ✅ OPTIMIZATION: Add select to fetch only necessary fields
    const gameSessions = await prisma.gameSession.findMany({
      where: {
        teamId: parseInt(teamId, 10),
      },
      select: {
        id: true,
        gameId: true,
        gameName: true,
        backgroundImage: true,
        genres: true,
        platforms: true,
        rating: true,
        teamId: true,
        availability: true,
      },
    });

    return NextResponse.json(gameSessions || [], { status: 200 });
  } catch (error) {
    console.error("Error fetching team or game sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch team or game sessions" },
      { status: 500 }
    );
  }
}

// // ✅ **POST: Add a new game to the team's schedule** -----------------------------------------------------------------------------------
// export async function POST(req: NextRequest, props: Props) {
//   const params = await props.params;
//   const { userId, teamId } = params;

//   if (!userId || !teamId) {
//     return NextResponse.json(
//       { error: "Invalid userId or teamId" },
//       { status: 400 }
//     );
//   }

//   try {
//     const body = await req.json();

//     const newGame = await prisma.gameSession.create({
//       data: {
//         teamId: parseInt(teamId, 10),
//         gameId: body.gameId,
//         gameName: body.gameName,
//         backgroundImage: body.backgroundImage || "",
//         genres: body.genres || [],
//         platforms: body.platforms || [],
//         rating: body.rating ?? null,
//       },
//     });

//     return NextResponse.json(
//       { message: "Game added successfully", game: newGame },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("Error adding game to team:", error);
//     return NextResponse.json(
//       { error: "Failed to add game to team schedule" },
//       { status: 500 }
//     );
//   }
// }
