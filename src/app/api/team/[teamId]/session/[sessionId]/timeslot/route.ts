import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { TimeSlotState } from "@/types/TimeSlotState";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

// GET: Retrieve game session details and process team calendar ------------------------------------------------------------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const gameSessionId = searchParams.get("gameSessionId");

    if (!gameSessionId) {
      return NextResponse.json(
        { error: "gameSessionId is required" },
        { status: 400 }
      );
    }

    // ✅ OPTIMIZATION: Fetch only necessary data and let database do the work
    // Instead of fetching ALL availabilities, fetch only team + count members
    const gameSession = await prisma.gameSession.findUnique({
      where: {
        id: parseInt(gameSessionId),
      },
      select: {
        id: true,
        team: {
          select: {
            id: true,
            userId: true,
            _count: {
              select: { teamUsers: true }, // Get count without fetching all users
            },
          },
        },
      },
    });

    if (!gameSession) {
      return NextResponse.json(
        { error: "Game session not found" },
        { status: 404 }
      );
    }

    // ✅ OPTIMIZATION: Fetch only available hours (not all 365 days × 24 hours)
    // This is a separate query but much lighter - only fetches actual availability records
    const availabilities = await prisma.hourState.findMany({
      where: {
        availability: {
          user: {
            teamUsers: {
              some: {
                teamId: gameSession.team.id,
              },
            },
          },
        },
      },
      select: {
        state: true,
        hour: true,
        availability: {
          select: {
            day: true,
            user: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (!availabilities || availabilities.length === 0) {
      // No availabilities set, return empty calendar
      return NextResponse.json({
        updatedDayHours: [],
      });
    }

    // ✅ OPTIMIZATION: Process data more efficiently with a single pass
    const dayHours: { [key: string]: { [key: number]: string } } = {};
    const memberCount = gameSession.team._count.teamUsers;

    availabilities.forEach((hourState) => {
      const day = hourState.availability.day.toISOString().split("T")[0];

      if (!dayHours[day]) {
        dayHours[day] = {};
      }

      const hour = hourState.hour;

      if (!dayHours[day][hour]) {
        dayHours[day][hour] = TimeSlotState.TeamNotAvailable;
      }

      // Update the hour state based on availability
      if (
        hourState.state === TimeSlotState.AvailableAlways ||
        hourState.state === TimeSlotState.AvailableOnce
      ) {
        dayHours[day][hour] = TimeSlotState.TeamAllAvailable;
      }
    });

    return NextResponse.json({
      updatedDayHours: Object.entries(dayHours).map(([day, hours]) => ({
        day,
        hours: Object.entries(hours).map(([hour, state]) => ({
          hour: parseInt(hour),
          state,
        })),
      })),
    });
  } catch (error) {
    console.error("Error processing team calendar:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
