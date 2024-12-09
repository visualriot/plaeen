import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Hour {
  hour: number;
  state: string;
}

interface CalendarData {
  [day: string]: {
    [hour: string]: string;
  };
}

// GET USER AVAILABILITY

export function getUserAvailability() {
  const [isLoading, setIsLoading] = useState(true);
  const [userAvailability, setUserAvailability] = useState<CalendarData>({});
  const [error, setError] = useState<string | null>(null);

  const { data: session } = useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    const fetchUserAvailability = async () => {
      if (userId) {
        try {
          const response = await fetch(`/api/get-calendar?userId=${userId}`);
          if (response.ok) {
            const data = await response.json();
            setUserAvailability(data);
          } else {
            setError("Failed to fetch calendar data.");
          }
        } catch (err) {
          setError("Error fetching calendar data.");
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchUserAvailability();
  }, [userId]);

  return { userAvailability, isLoading, error };
}

// SAVE CALENDAR DATA

export async function saveCalendarData(userId: string, weekKey: string) {
  try {
    const calendarData: CalendarData = JSON.parse(
      localStorage.getItem(`dayHours-${weekKey}`) || "{}"
    );

    console.log("Raw calendar data from localStorage:", calendarData); // Add logging

    // Check if calendarData is empty
    if (Object.keys(calendarData).length === 0) {
      console.log("No calendar data found in localStorage");
      return;
    }

    // Transform the data to match the Prisma schema
    const transformedData: { [day: string]: Hour[] } = Object.entries(
      calendarData
    ).reduce((acc, [day, hours]) => {
      acc[day] = Object.entries(hours).map(([hour, state]) => ({
        hour: parseInt(hour, 10),
        state: state as string, // Ensure state is typed as string
      }));
      return acc;
    }, {} as { [day: string]: Hour[] });

    console.log("Transformed calendar data:", transformedData); // Add logging

    const response = await fetch(`/api/save-calendar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, calendarData: transformedData }),
    });

    console.log("Fetch response status:", response.status); // Add logging

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Fetch response error:", errorText); // Add logging
      throw new Error(`Failed to save calendar data: ${response.statusText}`);
    }

    console.log("Calendar data saved successfully");
  } catch (err) {
    console.error("Error saving calendar data:", err);
  }
}

//  BACKUP 9/12/2024 ---------------------------------------------------------------------------------------------------------------------------------------------
// import { useEffect, useState } from "react";
// import { useSession } from "next-auth/react"; // For session data
// import { PrismaClient } from "@prisma/client";
// const prisma = new PrismaClient();

// interface Hour {
//   hour: number;
//   state: string;
// }

// interface CalendarData {
//   [day: string]: {
//     [hour: string]: string;
//   };
// }

// interface TransformedData {
//   day: string;
//   hours: Hour[];
// }

// export function getUserAvailability(shouldFetch = true) {
//   const [isLoading, setIsLoading] = useState(true);
//   const [userAvailability, setUserAvailability] = useState<{
//     [key: string]: { [key: number]: string };
//   }>({});
//   const [error, setError] = useState<string | null>(null);

//   const { data: session } = useSession(); // Get the user session
//   const userId = session?.user?.id; // Extract userId

//   useEffect(() => {
//     setIsLoading(true);
//     if (session?.user?.id) {
//       // Fetch teams that the user has created or been invited to
//       const fetchUserAvalability = async () => {
//         try {
//           const response = await fetch(`/api/get-calendar?userId=${userId}`);
//           if (response.ok) {
//             const data = await response.json();
//             setUserAvailability(data);
//           } else {
//             console.error("Failed to fetch calendar");
//           }
//         } catch (error) {
//           console.error("Error fetching calendar:", error);
//         }
//       };

//       fetchUserAvalability();
//     }

//     // Load user avatar and username
//     setIsLoading(false);
//   }, [session]);

//   useEffect(() => {
//     if (error) {
//       console.error("Error fetching user availability:", error);
//     }
//   }, [error]);

//   return { userAvailability, isLoading, error };
// }

// // Function to save calendar data from local storage to Prisma
// export async function saveCalendarData(userId: string, weekKey: string) {
//   try {
//     const calendarData: CalendarData = JSON.parse(
//       localStorage.getItem(`dayHours-${weekKey}`) || "{}"
//     );

//     console.log("Saving calendar data:", calendarData);

//     // Transform the data to match the Prisma schema
//     const transformedData: TransformedData[] = Object.entries(calendarData).map(
//       ([day, hours]) => ({
//         day,
//         hours: Object.entries(hours).map(([hour, state]) => ({
//           hour: parseInt(hour, 10),
//           state: state as string, // Ensure state is typed as string
//         })),
//       })
//     );

//     // Save calendar data to Prisma
//     for (const { day, hours } of transformedData) {
//       await prisma.availability.upsert({
//         where: {
//           userId_day: {
//             userId,
//             day: new Date(day),
//           },
//         },
//         update: {
//           hourStates: {
//             deleteMany: {},
//             create: hours.map((hour) => ({
//               hour: hour.hour,
//               state: hour.state,
//             })),
//           },
//         },
//         create: {
//           userId,
//           day: new Date(day),
//           hourStates: {
//             create: hours.map((hour) => ({
//               hour: hour.hour,
//               state: hour.state,
//             })),
//           },
//         },
//       });
//     }

//     console.log("Calendar data saved successfully");
//     console.log("Calendar data:", transformedData);
//   } catch (err) {
//     console.error("Error saving calendar data:", err);
//   }
// }

// BACKUP 8.12.2024
// import { useEffect, useState } from "react";
// import { PrismaClient } from "@prisma/client";

// const prisma = new PrismaClient();

// interface Availability {
//   day: string;
//   hours: { hour: number; state: string }[];
// }

// export function useUserCalendarData(userId?: string, shouldFetch = true) {
//   const [isLoading, setIsLoading] = useState(true);
//   const [userAvailability, setUserAvailability] = useState<{
//     [key: string]: { [key: number]: string };
//   }>({});

//   console.log("userId", userId);

//   // Function to fetch user calendar data from Prisma DB
//   const fetchUserCalendarData = async (): Promise<{
//     [key: string]: { [key: number]: string };
//   }> => {
//     try {
//       // Fetch user availability from the Prisma database
//       const user = await prisma.user.findUnique({
//         where: { id: userId },
//         include: {
//           availabilities: {
//             include: {
//               hourStates: true, // Include hour states
//             },
//           },
//         },
//       });

//       // Initialize an empty object to store user availability
//       let newUserDayHours: { [key: string]: { [key: number]: string } } = {};

//       if (user) {
//         user.availabilities.forEach((availability) => {
//           const day = availability.day.toISOString().split("T")[0]; // Format day as 'YYYY-MM-DD'

//           if (!newUserDayHours[day]) {
//             newUserDayHours[day] = {};
//           }

//           availability.hourStates.forEach((hourState) => {
//             newUserDayHours[day][hourState.hour] = hourState.state;
//           });
//         });
//       }

//       return newUserDayHours;
//     } catch (error) {
//       console.error("Error fetching user availability:", error);
//       return {};
//     }
//   };

//   useEffect(() => {
//     if (shouldFetch && userId) {
//       // Fetch data and set availability as a constant
//       setIsLoading(true);
//       fetchUserCalendarData().then((data) => {
//         setUserAvailability(data); // Set user availability once fetched
//         setIsLoading(false);
//       });
//     }
//   }, [shouldFetch, userId]);

//   return {
//     userAvailability,
//     isLoading,
//   };
// }

//BACKUP 7.12.2024
// import { useEffect, useState } from "react";

// interface Availability {
//   day: string;
//   hours: { hour: number; state: string }[];
// }

// export function useUserCalendarData(userId?: string, shouldFetch = true) {
//   const [isLoading, setIsLoading] = useState(true);
//   const [userAvailability, setUserAvailability] = useState<{
//     [key: string]: { [key: number]: string };
//   }>({});

//   // Function to fetch user calendar data
//   const fetchUserCalendarData = async (): Promise<{
//     [key: string]: { [key: number]: string };
//   }> => {
//     try {
//       const userCalendarResponse = await fetch("/data/user-calendar.json");
//       if (!userCalendarResponse.ok) {
//         throw new Error(
//           `Error fetching user calendar: ${userCalendarResponse.statusText}`
//         );
//       }
//       const userCalendar = await userCalendarResponse.json();

//       const userSchedule = userCalendar.find(
//         (calendar: { user_id: string; availability: Availability[] }) =>
//           calendar.user_id === userId
//       );

//       let newUserDayHours: { [key: string]: { [key: number]: string } } = {};

//       if (userSchedule) {
//         userSchedule.availability.forEach((availability: Availability) => {
//           const day = availability.day;

//           if (!newUserDayHours[day]) {
//             newUserDayHours[day] = {};
//           }

//           availability.hours.forEach(({ hour, state }) => {
//             newUserDayHours[day][hour] = state;
//           });
//         });
//       }

//       return newUserDayHours;
//     } catch (error) {
//       console.error("Error fetching user availability:", error);
//       return {};
//     }
//   };

//   useEffect(() => {
//     if (shouldFetch && userId) {
//       // Fetch data and set availability as a constant
//       setIsLoading(true);
//       fetchUserCalendarData().then((data) => {
//         setUserAvailability(data); // Set user availability once fetched
//         setIsLoading(false);
//       });
//     }
//   }, [shouldFetch, userId]);

//   return {
//     userAvailability,
//     isLoading,
//   };
// }
