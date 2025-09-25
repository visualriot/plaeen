// THIS IS JUST A TEMPORARY CODE AND WILL BE REPLACED WITH THE FINAL CODE

import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { TimeSlotState } from "@/types/TimeSlotState";
import { auth } from "@/auth"; // Adjust the import path as necessary

const prisma = new PrismaClient();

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

    // First, verify the game session exists
    const gameSession = await prisma.gameSession.findUnique({
      where: {
        id: parseInt(gameSessionId),
      },
      include: {
        team: {
          include: {
            teamUsers: {
              include: {
                user: {
                  include: {
                    availabilities: {
                      include: {
                        hourStates: true,
                      },
                    },
                  },
                },
              },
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

    // Initialize dayHours
    const dayHours: { [key: string]: { [key: number]: string } } = {};

    // Process team users' availabilities
    gameSession.team.teamUsers.forEach((teamUser) => {
      teamUser.user.availabilities.forEach((availability) => {
        const day = availability.day.toISOString().split("T")[0];

        if (!dayHours[day]) {
          dayHours[day] = {};
        }

        availability.hourStates.forEach((hourState) => {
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
      });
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
