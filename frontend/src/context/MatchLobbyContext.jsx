// src/context/MatchLobbyContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useParams } from "react-router-dom";
import MatchApi from "../services/matches/matchApi";
import socketService from "../services/socket/socketService";
import { useAuth } from "./authContext";

const MatchLobbyContext = createContext();

export const MatchLobbyProvider = ({ children }) => {
  const matchId = useParams();
  console.log("id", matchId);
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [players, setPlayers] = useState([]);
  const [teamA, setTeamA] = useState([]);
  const [teamB, setTeamB] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isHost, setIsHost] = useState(false);

  // Initialize match data
  // src/context/MatchLobbyContext.jsx
  const fetchMatchData = useCallback(async () => {
    if (!matchId || !user) {
      console.error("Cannot fetch match data: missing matchId or user", {
        matchId,
        user,
      });
      setError("Invalid match ID or user not authenticated");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log("Starting fetch for matchId:", matchId);
      const response = await MatchApi.getMatchDetails(matchId);
      console.log("API response:", response);
      const matchData = response.data;
      console.log("Match data received:", matchData);
      setMatch(matchData.match);
      setPlayers(matchData.players || []);
      setIsHost(matchData.match.host_id === user?.id);
      setTeamA((matchData.players || []).filter((p) => p.team === "A"));
      setTeamB((matchData.players || []).filter((p) => p.team === "B"));
      setIsPlayerInMatch(matchData.players?.some((p) => p.id === user?.id));
      setMaxPlayers(matchData.match.max_players || 10);
    } catch (err) {
      console.error("Error fetching match data:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      setError(err.message || "Failed to fetch match data");
    } finally {
      setLoading(false);
      console.log("Loading set to false"); // Debug log
    }
  }, [matchId, user]);

  // Socket event handlers
  const handlePlayerJoined = useCallback((data) => {
    const { player, match: updatedMatch } = data;

    setMatch(updatedMatch);
    setPlayers((prev) => {
      const exists = prev.find((p) => p.id === player.id);
      if (exists) return prev;
      return [...prev, player];
    });

    if (player.team === "A") {
      setTeamA((prev) => {
        const exists = prev.find((p) => p.id === player.id);
        if (exists) return prev;
        return [...prev, player];
      });
    } else if (player.team === "B") {
      setTeamB((prev) => {
        const exists = prev.find((p) => p.id === player.id);
        if (exists) return prev;
        return [...prev, player];
      });
    }
  }, []);

  const handlePlayerLeft = useCallback((data) => {
    const { playerId, match: updatedMatch } = data;

    setMatch(updatedMatch);
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setTeamA((prev) => prev.filter((p) => p.id !== playerId));
    setTeamB((prev) => prev.filter((p) => p.id !== playerId));
  }, []);

  const handleTeamAssigned = useCallback((data) => {
    const { playerId, team, player } = data;

    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, team } : p))
    );

    // Remove from both teams first
    setTeamA((prev) => prev.filter((p) => p.id !== playerId));
    setTeamB((prev) => prev.filter((p) => p.id !== playerId));

    // Add to correct team
    if (team === "A") {
      setTeamA((prev) => [...prev, { ...player, team }]);
    } else if (team === "B") {
      setTeamB((prev) => [...prev, { ...player, team }]);
    }
  }, []);

  const handlePlayerKicked = useCallback((data) => {
    const { playerId, match: updatedMatch } = data;

    setMatch(updatedMatch);
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setTeamA((prev) => prev.filter((p) => p.id !== playerId));
    setTeamB((prev) => prev.filter((p) => p.id !== playerId));
  }, []);

  const handleMatchUpdated = useCallback((data) => {
    const { match: updatedMatch } = data;
    setMatch(updatedMatch);
  }, []);

  const handleMatchStarted = useCallback((data) => {
    const { match: updatedMatch } = data;
    setMatch(updatedMatch);
    // You might want to redirect to game page or show game started UI
  }, []);

  // Initialize socket connection and listeners
  useEffect(() => {
    if (!user || !matchId) return;

    // Connect to socket if not already connected
    if (!socketService.isConnected) {
      socketService.connect(user.token || "temp-token");
    }

    // Join match room
    socketService.joinMatchRoom(matchId);

    // Set up event listeners
    socketService.onPlayerJoined(handlePlayerJoined);
    socketService.onPlayerLeft(handlePlayerLeft);
    socketService.onTeamAssigned(handleTeamAssigned);
    socketService.onPlayerKicked(handlePlayerKicked);
    socketService.onMatchUpdated(handleMatchUpdated);
    socketService.onMatchStarted(handleMatchStarted);

    return () => {
      socketService.leaveMatchRoom(matchId);
      socketService.off("player_joined", handlePlayerJoined);
      socketService.off("player_left", handlePlayerLeft);
      socketService.off("team_assigned", handleTeamAssigned);
      socketService.off("player_kicked", handlePlayerKicked);
      socketService.off("match_updated", handleMatchUpdated);
      socketService.off("match_started", handleMatchStarted);
    };
  }, [
    user,
    matchId,
    handlePlayerJoined,
    handlePlayerLeft,
    handleTeamAssigned,
    handlePlayerKicked,
    handleMatchUpdated,
    handleMatchStarted,
  ]);

  // Fetch initial data
  useEffect(() => {
    if (matchId && user) {
      fetchMatchData();
    }
  }, [matchId, user, fetchMatchData]);

  // Actions
  const joinMatch = async (team = null) => {
    try {
      await MatchApi.joinMatch(matchId, team);
      socketService.joinMatch(matchId, team);
    } catch (err) {
      console.error("Error joining match:", err);
      setError(err.message);
    }
  };

  const leaveMatch = async () => {
    try {
      await MatchApi.leaveMatch(matchId);
      socketService.leaveMatch(matchId);
    } catch (err) {
      console.error("Error leaving match:", err);
      setError(err.message);
    }
  };

  const assignPlayerToTeam = async (playerId, team) => {
    if (!isHost) return;

    try {
      await MatchApi.assignTeam(matchId, playerId, team);
      socketService.assignTeam(matchId, playerId, team);
    } catch (err) {
      console.error("Error assigning team:", err);
      setError(err.message);
    }
  };

  const kickPlayer = async (playerId) => {
    if (!isHost) return;

    try {
      await MatchApi.kickPlayer(matchId, playerId);
      socketService.kickPlayer(matchId, playerId);
    } catch (err) {
      console.error("Error kicking player:", err);
      setError(err.message);
    }
  };

  const startMatch = async () => {
    if (!isHost) return;

    try {
      await MatchApi.startMatch(matchId);
      socketService.startMatch(matchId);
    } catch (err) {
      console.error("Error starting match:", err);
      setError(err.message);
    }
  };

  const updateMatchSettings = async (settings) => {
    if (!isHost) return;

    try {
      await MatchApi.updateMatchSettings(matchId, settings);
      socketService.updateMatchSettings(matchId, settings);
    } catch (err) {
      console.error("Error updating match settings:", err);
      setError(err.message);
    }
  };

  const value = {
    match,
    players,
    teamA,
    teamB,
    loading,
    error,
    isHost,
    // Actions
    joinMatch,
    leaveMatch,
    assignPlayerToTeam,
    kickPlayer,
    startMatch,
    updateMatchSettings,
    // Computed values
    currentPlayer: players.find((p) => p.id === user?.id),
    isPlayerInMatch: players.some((p) => p.id === user?.id),
    maxPlayers: match?.max_players || 10,
    totalPlayers: teamA.length + teamB.length,
    canStart:
      isHost &&
      teamA.length > 0 &&
      teamB.length > 0 &&
      match?.match_status === "scheduled",
  };

  return (
    <MatchLobbyContext.Provider value={value}>
      {children}
    </MatchLobbyContext.Provider>
  );
};

export const useMatchLobby = () => {
  const context = useContext(MatchLobbyContext);
  if (!context) {
    throw new Error("useMatchLobby must be used within a MatchLobbyProvider");
  }
  return context;
};
