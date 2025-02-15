// import { useEffect, useState, useCallback } from "react";
// import { TimeSlotState } from "@/types/TimeSlotState";

// interface CalendarData {
//   [day: string]: {
//     [hour: string]: string;
//   };
// }

// export function useTeamAvailability(gameSessionId: string) {
//   const [isLoading, setIsLoading] = useState(true);
//   const [teamAvailability, setTeamAvailability] = useState<CalendarData>({});
//   const [error, setError] = useState<string | null>(null);

//   const fetchTeamAvailability = useCallback(async () => {
//     if (!gameSessionId) {
//       setError("Game session ID is required");
//       setIsLoading(false);
//       return;
//     }

//     try {
//       setIsLoading(true);
//       console.log("Fetching availability for game session:", gameSessionId);
//       const response = await fetch(
//         `/api/get-game-calendar?gameSessionId=${gameSessionId}`
//       );
//       if (response.ok) {
//         const data = await response.json();
//         console.log("Raw calendar data:", data);

//         const formattedData = data.updatedDayHours.map((day: any) => ({
//           day: day.day,
//           hours: day.hours.map((hour: any) => ({
//             hour: parseInt(hour.hour),
//             state: hour.state as TimeSlotState,
//           })),
//         }));

//         console.log("Formatted calendar data:", formattedData);
//         setTeamAvailability(data.updatedDayHours);
//       } else {
//         setError("Failed to fetch calendar data.");
//       }
//     } catch (err) {
//       setError("Error fetching calendar data.");
//       console.error(err);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [gameSessionId]);

//   useEffect(() => {
//     fetchTeamAvailability();
//   }, [fetchTeamAvailability]);

//   return { teamAvailability, isLoading, error, refetch: fetchTeamAvailability };
// }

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
