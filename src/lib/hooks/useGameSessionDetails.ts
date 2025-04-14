import { useEffect, useState, useCallback } from "react";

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
  availability?: {
    id: number;
    userId: string;
    day: Date;
    hourStates: {
      id: number;
      hour: number;
      state: string;
    }[];
  };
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

  const fetchTeamDetailsAndGames = useCallback(async () => {
    if (!teamId) return;

    setIsLoading(true);
    setError(null);

    try {
      const [teamResponse, usersResponse] = await Promise.all([
        fetch(`/api/team/${teamId}`),
        fetch(`/api/user`),
      ]);

      if (!usersResponse.ok) throw new Error("Failed to fetch users data");
      if (!teamResponse.ok) throw new Error("Failed to fetch team data");

      // Fetch team details
      const teamData = await teamResponse.json();

      if (!teamData || !teamData.teamName)
        throw new Error("Invalid team data format");

      setTeamName(teamData.teamName);

      // Fetch users data
      const usersData = await usersResponse.json();

      // Fetch game sessions data
      const gamesResponse = await fetch(`/api/team/${teamId}/session`);
      if (!gamesResponse.ok) throw new Error("Failed to fetch games data");

      const gameData: GameSession[] = await gamesResponse.json();

      const uniqueGames = gameData.filter(
        (game: GameSession, index: number, self: GameSession[]) =>
          index === self.findIndex((g) => g.gameName === game.gameName)
      );

      setTeamGames(uniqueGames);
      setFilteredGames(uniqueGames);

      if (uniqueGames.length > 0) {
        setMostRecentGame(uniqueGames[uniqueGames.length - 1]);
        setGameSession(uniqueGames[uniqueGames.length - 1]);
      }

      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching team details:", error);
      setError("Error fetching team, games, or users");
      setTeamName("Unknown Team");
    } finally {
      setIsLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchTeamDetailsAndGames();
  }, [teamId, fetchTeamDetailsAndGames]);

  return {
    sessionId: gameSession?.id,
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
