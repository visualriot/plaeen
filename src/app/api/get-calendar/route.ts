// src/app/api/get-calendar/route.ts

import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface HourState {
  [hour: number]: string;
}

interface DayHours {
  [day: string]: HourState;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    console.error("Invalid userId");
    return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
  }

  console.log(`Fetching availability for userId: ${userId}`);

  try {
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

    console.log(`User found: ${JSON.stringify(user)}`);

    // Transform the data as needed for the frontend
    const dayHours: DayHours = user.availabilities.reduce((acc, avail) => {
      const day = avail.day.toISOString().split("T")[0];
      acc[day] = avail.hourStates.reduce((hourAcc, hourState) => {
        hourAcc[hourState.hour] = hourState.state;
        return hourAcc;
      }, {} as HourState);
      return acc;
    }, {} as DayHours);

    console.log(`Transformed data: ${JSON.stringify(dayHours)}`);

    return NextResponse.json({ dayHours });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
