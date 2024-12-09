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
      const updatedHourStates = existingAvailability?.hourStates.reduce((acc, hourState) => {
        acc[hourState.hour] = hourState.state;
        return acc;
      }, {} as { [hour: number]: string }) || {};

      hours.forEach(hour => {
        updatedHourStates[hour.hour] = hour.state;
      });

      const hourStatesArray = Object.entries(updatedHourStates).map(([hour, state]) => ({
        hour: parseInt(hour, 10),
        state,
      }));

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