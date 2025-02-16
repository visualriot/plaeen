import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface TeamData {
  id: number;
  teamName: string;
  image: string;
}

export function useUserTeams() {
  const [isLoading, setIsLoading] = useState(true);
  const [userTeams, setUserTeams] = useState<TeamData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { data: session } = useSession();
  const userId = session?.user?.id;

  const fetchUserTeams = useCallback(async () => {
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/teams/${userId}`);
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
  }, [userId]);

  useEffect(() => {
    fetchUserTeams();
  }, [fetchUserTeams]);

  return { userTeams, isLoading, error, refetch: fetchUserTeams };
}
