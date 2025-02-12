import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { set } from "date-fns";

interface GameSession {
  id: number;
  gameName: string;
  gameId: number;
  released: string;
  backgroundImage?: string;
  genres?: { name: string }[];
  platforms?: { platform: { name: string } }[];
  rating?: number;
  tags?: { id: number; name: string; slug: string }[];
}

export function useGameSessionDetails(teamId: string) {
  const [isLoading, setIsLoading] = useState(true);
  const [gameSession, setGameSession] = useState<GameSession>();
  const [teamName, setTeamName] = useState<string>("");
  const [teamGames, setTeamGames] = useState<GameSession[]>([]);
  const [filteredGames, setFilteredGames] = useState<GameSession[]>([]);
  const [mostRecentGame, setMostRecentGame] = useState<GameSession | null>(
    null
  );
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { data: session } = useSession();
  const userId = session?.user?.id;

  const fetchTeamDetailsAndGames = useCallback(async () => {
    if (!userId || !teamId) return;

    setIsLoading(true);
    setError(null);

    try {
      const [teamResponse, gamesResponse, usersResponse] = await Promise.all([
        fetch(`/api/teams/${userId}/${teamId}`),
        fetch(`/api/teams/${userId}/${teamId}/games`),
        fetch(`/api/user`),
      ]);

      if (!teamResponse.ok) {
        throw new Error("Failed to fetch team data");
      }

      const teamData = await teamResponse.json();
      console.log("Team Data received:", teamData);

      // Direct access to teamName since it's a single object
      if (teamData && teamData.teamName) {
        setTeamName(teamData.teamName);
      } else {
        throw new Error("Invalid team data format");
      }

      const gameData: GameSession[] = await gamesResponse.json();
      const usersData = await usersResponse.json();

      const uniqueGames = gameData.filter(
        (game: GameSession, index: number, self: GameSession[]) =>
          index === self.findIndex((g) => g.gameName === game.gameName)
      );

      setTeamGames(uniqueGames);
      setFilteredGames(uniqueGames);

      if (uniqueGames.length > 0) {
        setMostRecentGame(uniqueGames[uniqueGames.length - 1]);
      }

      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching team details:", error);
      setError("Error fetching team, games, or users");
      setTeamName("Unknown Team");
    } finally {
      setIsLoading(false);
    }
  }, [userId, teamId]);

  useEffect(() => {
    if (userId) {
      fetchTeamDetailsAndGames();
    }
  }, [userId, teamId, fetchTeamDetailsAndGames]);

  return {
    gameSession,
    isLoading,
    error,
    teamName,
    setTeamName,
    teamGames,
    setTeamGames,
    filteredGames,
    setFilteredGames,
    mostRecentGame,
    setMostRecentGame,
    users,
    refetch: fetchTeamDetailsAndGames,
  };
}
