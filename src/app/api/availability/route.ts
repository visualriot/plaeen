import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { rateLimiter, rateLimitResponse } from "@/lib/utils/rateLimit";

const prisma = db;

interface HourState {
  [hour: number]: string;
}

interface DayHours {
  [day: string]: HourState;
}

interface Hour {
  hour: number;
  state: string;
}

interface CalendarData {
  [day: string]: Hour[];
}

// GET CALENDAR DATA --------------------------------------------------------------------------------------------------------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // ✅ OPTIMIZATION: Fetch only availability data, not entire user
    const availabilities = await prisma.availability.findMany({
      where: { userId },
      select: {
        day: true,
        hourStates: {
          select: {
            hour: true,
            state: true,
          },
        },
      },
    });

    // Transform the data as needed for the frontend
    const dayHours: DayHours = availabilities.reduce((acc, avail) => {
      const day = avail.day.toISOString().split("T")[0];
      acc[day] = avail.hourStates.reduce((hourAcc, hourState) => {
        hourAcc[hourState.hour] = hourState.state;
        return hourAcc;
      }, {} as HourState);
      return acc;
    }, {} as DayHours);

    return NextResponse.json({ dayHours });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error fetching availability:", errorMessage);
    return NextResponse.json(
      { error: "Failed to fetch availability data", code: "FETCH_FAILED" },
      { status: 500 }
    );
  }
}

// UPDATE CALENDAR DATA -----------------------------------------------------------------------------------------------------------------------------------------
// ✅ FIXED: Batched queries instead of loop with await
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ✅ SECURITY: Rate limit calendar updates (30 per minute per user)
    const { isLimited, retryAfter } = rateLimiter.check(
      `availability-post:${userId}`,
      30,
      60
    );

    if (isLimited) {
      return rateLimitResponse(retryAfter);
    }

    const { calendarData }: { calendarData: CalendarData } = await req.json();

    if (!calendarData || Object.keys(calendarData).length === 0) {
      return NextResponse.json(
        { error: "Calendar data is required", code: "MISSING_FIELDS" },
        { status: 422 }
      );
    }

    // Extract all dates to fetch in ONE query instead of per-day queries
    const dates = Object.keys(calendarData).map((day) => new Date(day));

    // ✅ OPTIMIZATION: Fetch ALL existing availabilities in one query
    const existingAvailabilities = await prisma.availability.findMany({
      where: {
        userId,
        day: { in: dates },
      },
      include: { hourStates: true },
    });

    // Create a map for quick lookup
    const existingAvailabilityMap = new Map(
      existingAvailabilities.map((av) => [
        av.day.toISOString().split("T")[0],
        av,
      ])
    );

    // Process all days
    for (const [day, hours] of Object.entries(calendarData)) {
      const dayDate = new Date(day);
      const dayKey = day;
      const existingAvailability = existingAvailabilityMap.get(dayKey);

      // Merge existing hourStates with new hourStates
      const updatedHourStates =
        existingAvailability?.hourStates.reduce((acc, hourState) => {
          acc[hourState.hour] = hourState.state;
          return acc;
        }, {} as { [hour: number]: string }) || {};

      hours.forEach((hour) => {
        updatedHourStates[hour.hour] = hour.state;
      });

      const hourStatesArray = Object.entries(updatedHourStates).map(
        ([hour, state]) => ({
          hour: parseInt(hour, 10),
          state,
        })
      );

      if (existingAvailability) {
        // Update existing availability
        await prisma.availability.update({
          where: { id: existingAvailability.id },
          data: {
            hourStates: {
              deleteMany: {}, // Clear existing data for the specific day
              create: hourStatesArray,
            },
          },
        });
      } else {
        // Create new availability
        await prisma.availability.create({
          data: {
            userId,
            day: dayDate,
            hourStates: {
              create: hourStatesArray,
            },
          },
        });
      }
    }

    return NextResponse.json(
      { message: "Calendar data saved successfully" },
      { status: 201 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error saving calendar data:", errorMessage);

    if (errorMessage.includes("JSON")) {
      return NextResponse.json(
        { error: "Invalid request body format", code: "INVALID_JSON" },
        { status: 400 }
      );
    }

    if (errorMessage.includes("Invalid date")) {
      return NextResponse.json(
        { error: "Invalid date format in calendar data", code: "INVALID_DATE" },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: "Failed to save calendar data", code: "SAVE_FAILED" },
      { status: 500 }
    );
  }
}

// DELETE ALL AVAILABILITY (not used at the moment) ----------------------------------------------------------------------------------------------------------------------------------
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    // Delete all availability records for the given user
    await prisma.availability.deleteMany({
      where: { userId },
    });

    console.log(`All availability for user ${userId} has been deleted.`);

    return NextResponse.json(
      { message: "All availability data deleted" },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error deleting all availability:", errorMessage);
    return NextResponse.json(
      { error: "Failed to delete availability data", code: "DELETE_FAILED" },
      { status: 500 }
    );
  }
}
