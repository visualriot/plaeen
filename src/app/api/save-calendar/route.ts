import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface Hour {
  hour: number;
  state: string;
}

interface CalendarData {
  [day: string]: Hour[];
}

export async function POST(req: NextRequest) {
  try {
    const {
      userId,
      calendarData,
    }: { userId: string; calendarData: CalendarData } = await req.json();

    if (!userId || !calendarData) {
      console.log("Missing required fields"); // Add logging
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log("Received calendar data:", calendarData); // Add logging

    for (const [day, hours] of Object.entries(calendarData)) {
      const dayDate = new Date(day);
      console.log(`Saving availability for ${userId} on ${dayDate}`); // Add logging

      await prisma.availability.upsert({
        where: { userId_day: { userId, day: dayDate } },
        update: {
          hourStates: {
            deleteMany: {}, // Clear existing data
            create: hours.map((hour) => ({
              hour: hour.hour,
              state: hour.state,
            })),
          },
        },
        create: {
          userId,
          day: dayDate,
          hourStates: {
            create: hours.map((hour) => ({
              hour: hour.hour,
              state: hour.state,
            })),
          },
        },
      });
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
