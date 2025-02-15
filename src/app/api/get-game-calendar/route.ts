import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { TimeSlotState } from "@/types/TimeSlotState";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const gameSessionId = searchParams.get("gameSessionId");

    if (!gameSessionId) {
      return NextResponse.json(
        { error: "gameSessionId is required" },
        { status: 400 }
      );
    }

    console.log("Fetching game session with ID:", gameSessionId);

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

// import { NextRequest, NextResponse } from "next/server";
// import { PrismaClient } from "@prisma/client";
// import { TimeSlotState } from "@/types/TimeSlotState";

// const prisma = new PrismaClient();

// interface HourState {
//   TeamAllAvailable: number;
//   TeamPartAvailable: number;
//   TeamNotAvailable: number;
// }

// interface DayHours {
//   [day: string]: {
//     [hour: number]: HourState;
//   };
// }

// export async function GET(req: NextRequest) {
//   const { searchParams } = new URL(req.url);
//   const gameSessionId = searchParams.get("gameSessionId");

//   if (!gameSessionId) {
//     console.error("Invalid gameSessionId");
//     return NextResponse.json(
//       { error: "Invalid gameSessionId" },
//       { status: 400 }
//     );
//   }

//   try {
//     const gameSession = await prisma.gameSession.findUnique({
//       where: { id: parseInt(gameSessionId) },
//       include: {
//         team: {
//           include: {
//             teamUsers: {
//               include: {
//                 user: {
//                   include: {
//                     availabilities: {
//                       include: {
//                         hourStates: true,
//                       },
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });

//     if (!gameSession) {
//       console.error(
//         `No game session found for gameSessionId: ${gameSessionId}`
//       );
//       return NextResponse.json(
//         { error: "Game session not found" },
//         { status: 404 }
//       );
//     }

//     const teamUsers = gameSession.team.teamUsers;

//     // Initialize dayHours
//     const dayHours: DayHours = {};

//     // Loop through each team member's availability
//     for (const teamUser of teamUsers) {
//       for (const availability of teamUser.user.availabilities) {
//         const day = availability.day.toISOString().split("T")[0];
//         if (!dayHours[day]) dayHours[day] = {};

//         for (const hourState of availability.hourStates) {
//           const hour = hourState.hour;

//           if (!dayHours[day][hour]) {
//             dayHours[day][hour] = {
//               TeamAllAvailable: 0,
//               TeamPartAvailable: 0,
//               TeamNotAvailable: 0,
//             };
//           }

//           if (
//             hourState.state === TimeSlotState.AvailableAlways ||
//             hourState.state === TimeSlotState.AvailableOnce
//           ) {
//             dayHours[day][hour].TeamAllAvailable += 1;
//           } else if (hourState.state === TimeSlotState.AvailableNever) {
//             dayHours[day][hour].TeamNotAvailable += 1;
//           } else if (hourState.state === TimeSlotState.TeamPartAvailable) {
//             dayHours[day][hour].TeamPartAvailable += 1;
//           }
//         }
//       }
//     }

//     // Update the slot states based on the availability comparison
//     const updatedDayHours = Object.entries(dayHours).map(([day, hours]) => {
//       const updatedHourStates = Object.entries(hours).map(([hour, states]) => {
//         const { TeamAllAvailable, TeamPartAvailable, TeamNotAvailable } =
//           states as HourState;

//         let newState = TimeSlotState.TeamNotAvailable; // Default to TeamNotAvailable

//         if (TeamAllAvailable === teamUsers.length) {
//           newState = TimeSlotState.TeamAllAvailable;
//         } else if (TeamPartAvailable > 0) {
//           newState = TimeSlotState.TeamPartAvailable;
//         }

//         return {
//           hour: parseInt(hour),
//           state: newState,
//         };
//       });

//       return {
//         day,
//         hours: updatedHourStates,
//       };
//     });

//     return NextResponse.json({ updatedDayHours });
//   } catch (error) {
//     console.error("Error processing team calendar:", error);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }

//BACKUP 2
// import { NextRequest, NextResponse } from "next/server";
// import { PrismaClient } from "@prisma/client";
// import { TimeSlotState } from "@/types/TimeSlotState";

// const prisma = new PrismaClient();

// interface HourState {
//   TeamAllAvailable: number;
//   TeamPartAvailable: number;
//   TeamNotAvailable: number;
// }

// interface DayHours {
//   [day: string]: {
//     [hour: number]: HourState;
//   };
// }

// export async function GET(req: NextRequest) {
//   const { searchParams } = new URL(req.url);
//   const gameSessionId = searchParams.get("gameSessionId");

//   if (!gameSessionId) {
//     console.error("Invalid gameSessionId");
//     return NextResponse.json(
//       { error: "Invalid gameSessionId" },
//       { status: 400 }
//     );
//   }

//   try {
//     console.log("Fetching game session with ID:", gameSessionId);
//     const gameSession = await prisma.gameSession.findUnique({
//       where: { id: parseInt(gameSessionId) },
//       include: {
//         team: {
//           include: {
//             teamUsers: {
//               include: {
//                 user: {
//                   include: {
//                     availabilities: {
//                       include: {
//                         hourStates: true,
//                       },
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });

//     if (!gameSession) {
//       console.error(
//         `No game session found for gameSessionId: ${gameSessionId}`
//       );
//       return NextResponse.json(
//         { error: "Game session not found" },
//         { status: 404 }
//       );
//     }

//     const teamUsers = gameSession.team.teamUsers;

//     // Initialize dayHours
//     const dayHours: DayHours = {};

//     // Loop through each team member's availability
//     for (const teamUser of teamUsers) {
//       for (const availability of teamUser.user.availabilities) {
//         const day = availability.day.toISOString().split("T")[0];
//         if (!dayHours[day]) dayHours[day] = {};

//         for (const hourState of availability.hourStates) {
//           const hour = hourState.hour;

//           if (!dayHours[day][hour]) {
//             dayHours[day][hour] = {
//               TeamAllAvailable: 0,
//               TeamPartAvailable: 0,
//               TeamNotAvailable: 0,
//             };
//           }

//           if (
//             hourState.state === TimeSlotState.AvailableAlways ||
//             hourState.state === TimeSlotState.AvailableOnce
//           ) {
//             dayHours[day][hour].TeamAllAvailable += 1;
//           } else if (hourState.state === TimeSlotState.AvailableNever) {
//             dayHours[day][hour].TeamNotAvailable += 1;
//           } else if (hourState.state === TimeSlotState.TeamPartAvailable) {
//             dayHours[day][hour].TeamPartAvailable += 1;
//           }
//         }
//       }
//     }

//     // Update the slot states based on the availability comparison
//     const updatedDayHours = Object.entries(dayHours).map(([day, hours]) => {
//       const updatedHourStates = Object.entries(hours).map(([hour, states]) => {
//         const { TeamAllAvailable, TeamPartAvailable, TeamNotAvailable } =
//           states as HourState;

//         let newState = TimeSlotState.TeamNotAvailable; // Default to TeamNotAvailable

//         if (TeamAllAvailable === teamUsers.length) {
//           newState = TimeSlotState.TeamAllAvailable;
//         } else if (TeamPartAvailable > 0) {
//           newState = TimeSlotState.TeamPartAvailable;
//         }

//         return {
//           hour: parseInt(hour),
//           state: newState,
//         };
//       });

//       return {
//         day,
//         hours: updatedHourStates,
//       };
//     });

//     return NextResponse.json({ updatedDayHours });
//   } catch (error) {
//     console.error("Error processing team calendar:", error);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }
