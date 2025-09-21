import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  Users,
  UserPlus,
  Save,
  ArrowLeft,
  Search,
  X,
} from "lucide-react";
import { useParams } from "react-router-dom";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";
import toast, { Toaster } from "react-hot-toast";

const AddTeamsTournament = () => {
  const { tournamentId } = useParams();
  const [tournamentDetails, setTournamentDetails] = useState({
    max_teams: 0,
    team_size: 8,
  });
  const [teams, setTeams] = useState([]);
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [teamsDataCache, setTeamsDataCache] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchQueries, setSearchQueries] = useState({});
  const dropdownRefs = useRef({});

  useEffect(() => {
    const fetchTournamentData = async () => {
      if (!tournamentId || isNaN(tournamentId)) {
        toast.error("Invalid tournament ID");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const tournamentResponse = await ownerDashboardApi.getTournamentDetails(
          tournamentId
        );
        const tournamentData = tournamentResponse.data.data;
        setTournamentDetails({
          max_teams: tournamentData.max_teams,
          team_size: tournamentData.team_size,
        });

        const teamsResponse =
          await ownerDashboardApi.getTournamentTeamsAndPlayers(tournamentId);
        const teamsData = teamsResponse.data.data.teams;
        setTeamsDataCache(teamsData);

        const existingTeams = teamsData.map((team) => ({
          id: team.id,
          name: team.team_name,
          players: Array(tournamentData.team_size)
            .fill(null)
            .map((_, idx) => team.players[idx]?.id || null),
          captainIndex: team.captain
            ? team.players.findIndex((p) => p?.id === team.captain.id)
            : null,
        }));

        const remainingTeamsCount =
          tournamentData.max_teams - existingTeams.length;
        const emptyTeams = Array.from(
          { length: remainingTeamsCount },
          (_, index) => ({
            id: `temp-${existingTeams.length + index + 1}`,
            name: "",
            players: Array(tournamentData.team_size).fill(null),
            captainIndex: null,
          })
        );

        const initialTeams = [...existingTeams, ...emptyTeams];

        const initialSearchQueries = {};
        teamsData.forEach((team) => {
          team.players.forEach((player, idx) => {
            if (player && player.id) {
              const dropdownKey = `${team.id}-${idx}`;
              initialSearchQueries[dropdownKey] =
                player.name && player.name.trim()
                  ? player.name
                  : player.username || "Unknown User";
            }
          });
        });

        setTeams(initialTeams);
        setSearchQueries(initialSearchQueries);
        setAvailablePlayers(teamsResponse.data.data.players || []);
        console.log("Teams:", initialTeams);
        console.log("Available Players:", teamsResponse.data.data.players);
        console.log("Initial Search Queries:", initialSearchQueries);
        console.log("Teams Data Cache:", teamsData);
        setLoading(false);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load data");
        console.error("Fetch error:", error);
        setLoading(false);
      }
    };

    fetchTournamentData();
  }, [tournamentId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (activeDropdown && dropdownRefs.current[activeDropdown]) {
        if (!dropdownRefs.current[activeDropdown].contains(event.target)) {
          setActiveDropdown(null);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeDropdown]);

  const addNewTeam = () => {
    if (teams.length >= tournamentDetails.max_teams) {
      toast.error(`Maximum ${tournamentDetails.max_teams} teams allowed`);
      return;
    }
    const newTeam = {
      id: `temp-${teams.length + 1}`,
      name: "",
      players: Array(tournamentDetails.team_size).fill(null),
      captainIndex: null,
    };
    setTeams([...teams, newTeam]);
  };

  const updateTeamName = (teamId, name) => {
    setTeams(
      teams.map((team) => (team.id === teamId ? { ...team, name } : team))
    );
  };

  const updatePlayer = (teamId, playerIndex, playerId, playerName) => {
    const dropdownKey = `${teamId}-${playerIndex}`;
    setSearchQueries((prev) => ({
      ...prev,
      [dropdownKey]: playerName || "",
    }));

    setTeams(
      teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              players: team.players.map((player, index) =>
                index === playerIndex ? playerId : player
              ),
              captainIndex:
                team.captainIndex === playerIndex && !playerId
                  ? null
                  : team.captainIndex,
            }
          : team
      )
    );

    if (playerName && playerName.length > 0) {
      setActiveDropdown(dropdownKey);
    } else {
      setActiveDropdown(null);
    }
  };

  const selectPlayer = (teamId, playerIndex, playerId, playerName) => {
    const dropdownKey = `${teamId}-${playerIndex}`;
    setTeams(
      teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              players: team.players.map((player, index) =>
                index === playerIndex ? playerId : player
              ),
              captainIndex:
                team.captainIndex === null &&
                !team.players.some((p, i) => i !== playerIndex && p !== null)
                  ? playerIndex
                  : team.captainIndex,
            }
          : team
      )
    );

    setSearchQueries((prev) => ({
      ...prev,
      [dropdownKey]: playerName,
    }));
    setActiveDropdown(null);
  };

  const clearPlayer = async (teamId, playerIndex) => {
    const playerId = teams.find((team) => team.id === teamId)?.players[
      playerIndex
    ];
    if (!playerId) return;

    try {
      const response = await ownerDashboardApi.removePlayerFromTeam({
        tournament_id: tournamentId,
        team_id: teamId,
        player_id: playerId,
      });

      const dropdownKey = `${teamId}-${playerIndex}`;
      setTeams(
        teams.map((team) =>
          team.id === teamId
            ? {
                ...team,
                players: team.players.map((player, index) =>
                  index === playerIndex ? null : player
                ),
                captainIndex:
                  team.captainIndex === playerIndex
                    ? team.players.findIndex(
                        (p, i) => i !== playerIndex && p !== null
                      )
                    : team.captainIndex,
              }
            : team
        )
      );
      setSearchQueries((prev) => {
        const updatedQueries = { ...prev };
        delete updatedQueries[dropdownKey];
        return updatedQueries;
      });
      setActiveDropdown(null);
      toast.success(response.data.message);

      const teamsResponse =
        await ownerDashboardApi.getTournamentTeamsAndPlayers(tournamentId);
      const teamsData = teamsResponse.data.data.teams;
      setAvailablePlayers(teamsResponse.data.data.players || []);
      const existingTeams = teamsData.map((team) => ({
        id: team.id,
        name: team.team_name,
        players: Array(tournamentDetails.team_size)
          .fill(null)
          .map((_, idx) => team.players[idx]?.id || null),
        captainIndex: team.captain
          ? team.players.findIndex((p) => p?.id === team.captain.id)
          : null,
      }));

      const remainingTeamsCount =
        tournamentDetails.max_teams - existingTeams.length;
      const emptyTeams = Array.from(
        { length: remainingTeamsCount },
        (_, index) => ({
          id: `temp-${existingTeams.length + index + 1}`,
          name: "",
          players: Array(tournamentDetails.team_size).fill(null),
          captainIndex: null,
        })
      );

      const updatedTeams = [...existingTeams, ...emptyTeams];
      const updatedSearchQueries = {};
      teamsData.forEach((team) => {
        team.players.forEach((player, idx) => {
          if (player && player.id) {
            const dropdownKey = `${team.id}-${idx}`;
            updatedSearchQueries[dropdownKey] =
              player.name && player.name.trim()
                ? player.name
                : player.username || "Unknown User";
          }
        });
      });
      setTeams(updatedTeams);
      setSearchQueries(updatedSearchQueries);
      setTeamsDataCache(teamsData);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove player");
      console.error("Clear player error:", error);
    }
  };

  const toggleCaptain = (teamId, playerIndex) => {
    setTeams(
      teams.map((team) =>
        team.id === teamId
          ? {
              ...team,
              captainIndex:
                team.captainIndex === playerIndex ? null : playerIndex,
            }
          : team
      )
    );
  };

  const getFilteredPlayers = (query, teamId) => {
    if (!query || query.length < 1) return [];
    const allAssignedPlayerIds = teams
      .flatMap((team) => team.players)
      .filter((p) => p !== null);

    return availablePlayers
      .filter(
        (player) =>
          (player.name?.toLowerCase().includes(query.toLowerCase()) ||
            player.username?.toLowerCase().includes(query.toLowerCase())) &&
          !allAssignedPlayerIds.includes(player.id)
      )
      .slice(0, 5);
  };

  const getPlayerName = (playerId) => {
    if (!playerId) return "";
    let player = null;
    for (const team of teamsDataCache) {
      player = team.players.find((p) => p.id === playerId);
      if (player) break;
    }
    if (!player) {
      player = availablePlayers.find((p) => p.id === playerId);
    }
    return player
      ? player.name && player.name.trim()
        ? player.name
        : player.username || "Unknown User"
      : "";
  };

  const saveTeam = async (teamId) => {
    if (!tournamentId || isNaN(tournamentId)) {
      toast.error("Invalid tournament ID");
      return;
    }

    const team = teams.find((t) => t.id === teamId);
    if (!team) {
      toast.error("Team not found");
      return;
    }

    const data = {
      tournament_id: tournamentId,
      teams: [
        {
          id: team.id.toString().startsWith("temp-") ? null : team.id,
          name: team.name.trim(),
          captain_id:
            team.captainIndex !== null ? team.players[team.captainIndex] : null,
          player_ids: team.players,
        },
      ],
    };

    const teamData = data.teams[0];
    if (!teamData.name) {
      toast.error("Team must have a name");
      return;
    }
    if (teamData.player_ids.some((p) => p !== null) && !teamData.captain_id) {
      toast.error(`Select a captain for team ${teamData.name}`);
      return;
    }
    if (
      teamData.captain_id &&
      !teamData.player_ids.includes(teamData.captain_id)
    ) {
      toast.error(
        `Captain for team ${teamData.name} must be one of the selected players`
      );
      return;
    }

    try {
      const response = await ownerDashboardApi.storeTournamentTeamsAndPlayers(
        data
      );
      const teamsResponse =
        await ownerDashboardApi.getTournamentTeamsAndPlayers(tournamentId);
      const teamsData = teamsResponse.data.data.teams;
      setAvailablePlayers(teamsResponse.data.data.players || []);
      const existingTeams = teamsData.map((team) => ({
        id: team.id,
        name: team.team_name,
        players: Array(tournamentDetails.team_size)
          .fill(null)
          .map((_, idx) => team.players[idx]?.id || null),
        captainIndex: team.captain
          ? team.players.findIndex((p) => p?.id === team.captain.id)
          : null,
      }));

      const remainingTeamsCount =
        tournamentDetails.max_teams - existingTeams.length;
      const emptyTeams = Array.from(
        { length: remainingTeamsCount },
        (_, index) => ({
          id: `temp-${existingTeams.length + index + 1}`,
          name: "",
          players: Array(tournamentDetails.team_size).fill(null),
          captainIndex: null,
        })
      );

      const updatedTeams = [...existingTeams, ...emptyTeams];
      const updatedSearchQueries = {};
      teamsData.forEach((team) => {
        team.players.forEach((player, idx) => {
          if (player && player.id) {
            const dropdownKey = `${team.id}-${idx}`;
            updatedSearchQueries[dropdownKey] =
              player.name && player.name.trim()
                ? player.name
                : player.username || "Unknown User";
          }
        });
      });
      setTeams(updatedTeams);
      setSearchQueries(updatedSearchQueries);
      setTeamsDataCache(teamsData);
      toast.success(response.data.message || "Team saved successfully");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to save team";
      const errors = error.response?.data?.errors;
      if (errors) {
        Object.values(errors).forEach((errorArray) => {
          errorArray.forEach((msg) => toast.error(msg));
        });
      } else {
        toast.error(errorMessage);
      }
      console.error("Save team error:", error);
    }
  };

  const saveTeams = async () => {
    if (!tournamentId || isNaN(tournamentId)) {
      toast.error("Invalid tournament ID");
      return;
    }

    const data = {
      tournament_id: tournamentId,
      teams: teams
        .filter(
          (team) => team.name.trim() && team.players.some((p) => p !== null)
        )
        .map((team) => ({
          id: team.id.toString().startsWith("temp-") ? null : team.id,
          name: team.name.trim(),
          captain_id:
            team.captainIndex !== null ? team.players[team.captainIndex] : null,
          player_ids: team.players,
        })),
    };

    for (const team of data.teams) {
      if (!team.name) {
        toast.error("All teams with players must have a name");
        return;
      }
      if (team.player_ids.some((p) => p !== null) && !team.captain_id) {
        toast.error(`Select a captain for team ${team.name}`);
        return;
      }
      if (team.captain_id && !team.player_ids.includes(team.captain_id)) {
        toast.error(
          `Captain for team ${team.name} must be one of the selected players`
        );
        return;
      }
    }

    try {
      const response = await ownerDashboardApi.storeTournamentTeamsAndPlayers(
        data
      );
      const teamsResponse =
        await ownerDashboardApi.getTournamentTeamsAndPlayers(tournamentId);
      const teamsData = teamsResponse.data.data.teams;
      setAvailablePlayers(teamsResponse.data.data.players || []);
      const existingTeams = teamsData.map((team) => ({
        id: team.id,
        name: team.team_name,
        players: Array(tournamentDetails.team_size)
          .fill(null)
          .map((_, idx) => team.players[idx]?.id || null),
        captainIndex: team.captain
          ? team.players.findIndex((p) => p?.id === team.captain.id)
          : null,
      }));

      const remainingTeamsCount =
        tournamentDetails.max_teams - existingTeams.length;
      const emptyTeams = Array.from(
        { length: remainingTeamsCount },
        (_, index) => ({
          id: `temp-${existingTeams.length + index + 1}`,
          name: "",
          players: Array(tournamentDetails.team_size).fill(null),
          captainIndex: null,
        })
      );

      const updatedTeams = [...existingTeams, ...emptyTeams];
      const updatedSearchQueries = {};
      teamsData.forEach((team) => {
        team.players.forEach((player, idx) => {
          if (player && player.id) {
            const dropdownKey = `${team.id}-${idx}`;
            updatedSearchQueries[dropdownKey] =
              player.name && player.name.trim()
                ? player.name
                : player.username || "Unknown User";
          }
        });
      });
      setTeams(updatedTeams);
      setSearchQueries(updatedSearchQueries);
      setTeamsDataCache(teamsData);
      toast.success(
        response.data.message || "Teams and players saved successfully"
      );
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to save teams";
      const errors = error.response?.data?.errors;
      if (errors) {
        Object.values(errors).forEach((errorArray) => {
          errorArray.forEach((msg) => toast.error(msg));
        });
      } else {
        toast.error(errorMessage);
      }
      console.error("Save error:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white p-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tournament data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white p-6">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() =>
                  (window.location.href = `/tournament/${tournamentId}`)
                }
                className="p-2 hover:bg-emerald-50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-emerald-600" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-emerald-900">
                  Manage Teams
                </h1>
                <p className="text-emerald-700 mt-1">
                  Create up to {tournamentDetails.max_teams} teams with{" "}
                  {tournamentDetails.team_size} players each
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={addNewTeam}
                className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
                disabled={teams.length >= tournamentDetails.max_teams}
              >
                <Plus className="w-4 h-4" />
                <span>Add Team</span>
              </button>
              <button
                onClick={saveTeams}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>Save All</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {teams.map((team, teamIndex) => (
            <div
              key={team.id}
              className="bg-white rounded-xl shadow-sm border border-emerald-100 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder={`Team ${teamIndex + 1} Name`}
                        value={team.name}
                        onChange={(e) =>
                          updateTeamName(team.id, e.target.value)
                        }
                        className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-white/70 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/30 w-full"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => saveTeam(team.id)}
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <UserPlus className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-semibold text-gray-900">Players</h3>
                  <span className="text-sm text-gray-500">
                    ({team.players.filter((p) => p !== null).length}/
                    {tournamentDetails.team_size})
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {team.players.map((playerId, playerIndex) => {
                    const dropdownKey = `${team.id}-${playerIndex}`;
                    const playerName = getPlayerName(playerId);
                    const currentQuery = searchQueries[dropdownKey] || "";
                    const filteredPlayers = getFilteredPlayers(
                      currentQuery,
                      team.id
                    );
                    const showDropdown =
                      activeDropdown === dropdownKey &&
                      filteredPlayers.length > 0 &&
                      !playerId;

                    console.log(`Player Slot ${dropdownKey}:`, {
                      playerId,
                      playerName,
                      currentQuery,
                      searchQueries: searchQueries[dropdownKey],
                    });

                    return (
                      <div
                        key={playerIndex}
                        className="relative"
                        ref={(el) => (dropdownRefs.current[dropdownKey] = el)}
                      >
                        <div className="flex items-center space-x-3 p-4 border-2 border-dashed border-gray-200 rounded-lg hover:border-emerald-300 transition-colors group">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                              playerId
                                ? "bg-emerald-100 text-emerald-600 border-2 border-emerald-200"
                                : "bg-gray-100 text-gray-400 border-2 border-gray-200 group-hover:border-emerald-300 group-hover:bg-emerald-50"
                            }`}
                          >
                            {playerId && playerName
                              ? playerName.charAt(0).toUpperCase()
                              : playerIndex + 1}
                          </div>

                          <div className="flex-1 relative flex items-center space-x-2">
                            <input
                              type="text"
                              placeholder={`Player ${playerIndex + 1}`}
                              value={playerId ? playerName : currentQuery}
                              onChange={(e) =>
                                updatePlayer(
                                  team.id,
                                  playerIndex,
                                  null,
                                  e.target.value
                                )
                              }
                              onFocus={() => {
                                if (!playerId && currentQuery.length > 0) {
                                  setActiveDropdown(dropdownKey);
                                }
                              }}
                              disabled={!!playerId}
                              className={`w-full bg-transparent border-none outline-none text-gray-900 placeholder-gray-400 font-medium ${
                                playerId ? "cursor-not-allowed opacity-70" : ""
                              }`}
                            />
                            {playerId && (
                              <button
                                onClick={() =>
                                  clearPlayer(team.id, playerIndex)
                                }
                                className="text-red-500 hover:text-red-700"
                                title="Clear player"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          <input
                            type="checkbox"
                            checked={team.captainIndex === playerIndex}
                            onChange={() => toggleCaptain(team.id, playerIndex)}
                            disabled={!playerId}
                            className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                            title={
                              playerId
                                ? "Mark as captain"
                                : "Select a player first"
                            }
                          />

                          <div
                            className={`w-2 h-2 rounded-full transition-colors ${
                              playerId ? "bg-emerald-400" : "bg-gray-300"
                            }`}
                          ></div>
                        </div>

                        {showDropdown && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                            <div className="p-2">
                              <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2 px-2">
                                <Search className="w-3 h-3" />
                                <span>Suggested players</span>
                              </div>
                              {filteredPlayers.map((suggestedPlayer) => (
                                <button
                                  key={suggestedPlayer.id}
                                  onClick={() =>
                                    selectPlayer(
                                      team.id,
                                      playerIndex,
                                      suggestedPlayer.id,
                                      suggestedPlayer.name &&
                                        suggestedPlayer.name.trim()
                                        ? suggestedPlayer.name
                                        : suggestedPlayer.username ||
                                            "Unknown User"
                                    )
                                  }
                                  className="w-full flex items-center space-x-3 p-3 hover:bg-emerald-50 rounded-lg transition-colors text-left"
                                >
                                  <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-sm font-medium">
                                    {(suggestedPlayer.name &&
                                    suggestedPlayer.name.trim()
                                      ? suggestedPlayer.name
                                      : suggestedPlayer.username ||
                                        "Unknown User"
                                    )
                                      .charAt(0)
                                      .toUpperCase()}
                                  </div>
                                  <div className="flex-1">
                                    <div className="font-medium text-gray-900">
                                      {suggestedPlayer.name &&
                                      suggestedPlayer.name.trim()
                                        ? suggestedPlayer.name
                                        : suggestedPlayer.username ||
                                          "Unknown User"}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {suggestedPlayer.position || "N/A"}
                                    </div>
                                  </div>
                                  <div className="text-xs text-emerald-600 font-medium">
                                    Select
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Team Progress</span>
                    <span className="font-medium text-emerald-600">
                      {team.players.filter((p) => p !== null).length}/
                      {tournamentDetails.team_size} players
                      {team.captainIndex !== null ? " • Captain selected" : ""}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          (team.players.filter((p) => p !== null).length /
                            tournamentDetails.team_size) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {teams.length === 0 && (
          <div className="text-center py-16">
            <div className="bg-emerald-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <Users className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No teams yet
            </h3>
            <p className="text-gray-600 mb-6">
              Add your first team to get started (Max:{" "}
              {tournamentDetails.max_teams} teams)
            </p>
            <button
              onClick={addNewTeam}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Add First Team
            </button>
          </div>
        )}

        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <span className="font-medium text-gray-900">{teams.length}</span>/
              {tournamentDetails.max_teams} teams created •
              <span className="font-medium text-gray-900 ml-1">
                {teams.reduce(
                  (total, team) =>
                    total + team.players.filter((p) => p !== null).length,
                  0
                )}
              </span>{" "}
              players added •
              <span className="font-medium text-gray-900 ml-1">
                {teams.filter((team) => team.captainIndex !== null).length}
              </span>{" "}
              captains selected
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  (window.location.href = `/tournament/${tournamentId}`)
                }
                className="px-4 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveTeams}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
              >
                Save & Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTeamsTournament;
