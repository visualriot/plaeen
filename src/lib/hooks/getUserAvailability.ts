import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface CalendarData {
  [day: string]: {
    [hour: string]: string;
  };
}

export function getUserAvailability() {
  const [isLoading, setIsLoading] = useState(true);
  const [userAvailability, setUserAvailability] = useState<CalendarData>({});
  const [error, setError] = useState<string | null>(null);

  const { data: session } = useSession();
  const userId = session?.user?.id;

  const fetchUserAvailability = useCallback(async () => {
    if (userId) {
      try {
        const response = await fetch(`/api/get-user-calendar?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          setUserAvailability(data.dayHours);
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
  }, [userId]);

  useEffect(() => {
    fetchUserAvailability();
  }, [fetchUserAvailability]);

  return { userAvailability, isLoading, error, refetch: fetchUserAvailability };
}

// import { useEffect, useState, useCallback } from "react";
// import { useSession } from "next-auth/react";

// interface CalendarData {
//   [day: string]: {
//     [hour: string]: string;
//   };
// }

// export function getUserAvailability() {
//   const [isLoading, setIsLoading] = useState(true);
//   const [userAvailability, setUserAvailability] = useState<CalendarData>({});
//   const [error, setError] = useState<string | null>(null);

//   const { data: session } = useSession();
//   const userId = session?.user?.id;

//   const fetchUserAvailability = useCallback(async () => {
//     if (userId) {
//       try {
//         const response = await fetch(`/api/get-calendar?userId=${userId}`);
//         if (response.ok) {
//           const data = await response.json();
//           setUserAvailability(data.dayHours);
//         } else {
//           setError("Failed to fetch calendar data.");
//         }
//       } catch (err) {
//         setError("Error fetching calendar data.");
//         console.error(err);
//       } finally {
//         setIsLoading(false);
//       }
//     }
//   }, [userId]);

//   useEffect(() => {
//     fetchUserAvailability();
//   }, [fetchUserAvailability]);

//   return { userAvailability, isLoading, error, refetch: fetchUserAvailability };
// }
