import { useEffect, useState, useCallback } from "react";

interface TeamData {
  id: number;
  teamName: string;
  image: string;
}

export function useUserTeams() {
  const [isLoading, setIsLoading] = useState(true);
  const [userTeams, setUserTeams] = useState<TeamData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchUserTeams = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/team`);
      if (response.ok) {
        const data: TeamData[] = await response.json();
        setUserTeams(data);
      } else {
        setError("Failed to fetch calendar data.");
      }
    } catch (err) {
      setError("Error fetching calendar data.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserTeams();
  }, [fetchUserTeams]);

  return { userTeams, isLoading, error, refetch: fetchUserTeams };
}
