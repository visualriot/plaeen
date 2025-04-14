import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@/auth"; // Adjust the import path as necessary

const prisma = new PrismaClient();

interface HourState {
  [hour: number]: string;
}

interface DayHours {
  [day: string]: HourState;
}

interface Params {
  userId: string;
}

interface Hour {
  hour: number;
  state: string;
}

interface CalendarData {
  [day: string]: Hour[];
}

type Props = {
  params: Promise<Params>;
};

// GET CALENDAR DATA --------------------------------------------------------------------------------------------------------------------------------------------------
export async function GET(req: NextRequest, props: Props) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        availabilities: {
          include: {
            hourStates: true,
          },
        },
      },
    });

    if (!user) {
      console.error(`No availability found for userId: ${userId}`);
      return NextResponse.json(
        { error: "Availability not found" },
        { status: 404 }
      );
    }

    // Transform the data as needed for the frontend
    const dayHours: DayHours = user.availabilities.reduce((acc, avail) => {
      const day = avail.day.toISOString().split("T")[0];
      acc[day] = avail.hourStates.reduce((hourAcc, hourState) => {
        hourAcc[hourState.hour] = hourState.state;
        return hourAcc;
      }, {} as HourState);
      return acc;
    }, {} as DayHours);

    return NextResponse.json({ dayHours });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// UPDATE CALENDAR DATA -----------------------------------------------------------------------------------------------------------------------------------------
// export async function POST(req: NextRequest) {
export async function POST(req: NextRequest, props: Props) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id; // Get userId from session for security

    const { calendarData }: { calendarData: CalendarData } = await req.json();

    if (!calendarData) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    for (const [day, hours] of Object.entries(calendarData)) {
      const dayDate = new Date(day);

      // Fetch existing hourStates for the day
      const existingAvailability = await prisma.availability.findUnique({
        where: { userId_day: { userId, day: dayDate } },
        include: { hourStates: true },
      });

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
    console.error("Error saving calendar data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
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
    console.error("Error deleting all availability:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
