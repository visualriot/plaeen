import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface CalendarData {
  [day: string]: {
    [hour: string]: string;
  };
}

export function useUserAvailability() {
  const [isLoading, setIsLoading] = useState(true);
  const [userAvailability, setUserAvailability] = useState<CalendarData>({});
  const [error, setError] = useState<string | null>(null);

  const { data: session } = useSession();
  const userId = session?.user?.id;
  console.log("User ID:", userId);

  const fetchUserAvailability = useCallback(async () => {
    if (userId) {
      try {
        const response = await fetch(`/api/user/${userId}/calendar`);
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
