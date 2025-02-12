import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface CalendarData {
  [day: string]: {
    [hour: string]: string;
  };
}

export function useTeamAvailability(gameSessionId: string) {
  const [isLoading, setIsLoading] = useState(true);
  const [teamAvailability, setTeamAvailability] = useState<CalendarData>({});
  const [error, setError] = useState<string | null>(null);

  const fetchTeamAvailability = useCallback(async () => {
    if (gameSessionId) {
      try {
        const response = await fetch(
          `/api/get-game-calendar?gameSessionId=${gameSessionId}`
        );
        if (response.ok) {
          const data = await response.json();
          setTeamAvailability(data.updatedDayHours);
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
  }, [gameSessionId]);

  useEffect(() => {
    fetchTeamAvailability();
  }, [fetchTeamAvailability]);

  return { teamAvailability, isLoading, error, refetch: fetchTeamAvailability };
}
