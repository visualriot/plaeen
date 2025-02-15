// import { NextResponse } from "next/server";
// import { PrismaClient } from "@prisma/client";

// const prisma = new PrismaClient();

// // Handle GET requests to fetch teams
// export async function GET() {
//   try {
//     // Fetch all teams (You can add filtering based on the user if needed)
//     const teams = await prisma.team.findMany();

//     return NextResponse.json(teams, { status: 200 });
//   } catch (error) {
//     console.error("Error fetching teams:", error);
//     return NextResponse.json(
//       { error: "Failed to fetch teams" },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Handle GET request for teams of a specific user
export async function GET(
  req: Request,
  context: { params: { userId: string } }
) {
  const { params } = context;
  const { userId } = await params;

  if (!userId) {
    return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
  }

  try {
    // Fetch teams associated with the user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        teams: {
          select: {
            id: true,
            teamName: true,
            image: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user.teams, { status: 200 });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json(
      { error: "Failed to fetch teams" },
      { status: 500 }
    );
  }
}
