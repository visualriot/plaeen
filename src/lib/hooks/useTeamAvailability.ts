import { useState, useEffect } from "react";
import { PrismaClient } from "@prisma/client";
import { TimeSlotState } from "@/types/TimeSlotState";

const prisma = new PrismaClient();

export function useTeamAvailability(gameSessionId: number) {
  const [dayHours, setDayHours] = useState<{
    [key: string]: { [key: number]: string };
  }>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGameSession = async () => {
      setIsLoading(true);
      try {
        const gameSession = await prisma.gameSession.findUnique({
          where: { id: gameSessionId },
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
          setError("Game session not found");
          return;
        }

        const newDayHours: { [key: string]: { [key: number]: string } } = {};

        gameSession.team.teamUsers.forEach((teamUser) => {
          teamUser.user.availabilities.forEach((availability) => {
            const day = availability.day.toISOString().split("T")[0];

            if (!newDayHours[day]) {
              newDayHours[day] = {};
            }

            availability.hourStates.forEach((hourState) => {
              const hour = hourState.hour;

              if (!newDayHours[day][hour]) {
                newDayHours[day][hour] = TimeSlotState.TeamNotAvailable;
              }

              // Update the hour state based on availability
              if (
                hourState.state === TimeSlotState.AvailableAlways ||
                hourState.state === TimeSlotState.AvailableOnce
              ) {
                newDayHours[day][hour] = TimeSlotState.TeamAllAvailable;
              }
            });
          });
        });

        setDayHours(newDayHours);
        setIsLoading(false);
      } catch (err) {
        setError("Internal server error");
        setIsLoading(false);
      }
    };

    if (gameSessionId) {
      fetchGameSession();
    }
  }, [gameSessionId]);

  return { dayHours, isLoading, error };
}
