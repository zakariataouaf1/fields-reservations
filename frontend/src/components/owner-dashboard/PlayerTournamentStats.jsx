import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";
import { Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

// Local fallback avatar
const FALLBACK_AVATAR = "/images/default-avatar.png";

const PlayerTournamentStats = () => {
  const { tournamentId } = useParams();
  const [players, setPlayers] = useState([]);
  const [editedStats, setEditedStats] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const playersPerPage = 50;

  // Memoized fetch function for players
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await ownerDashboardApi.getTournamentPlayers(
        tournamentId,
        {}
      );
      console.log("Players Response:", response.data); // Debug log
      setPlayers(
        Array.isArray(response.data.players) ? response.data.players : []
      );
      setEditedStats({});
      toast.success("Player stats loaded successfully", {
        position: "top-right",
        style: {
          background: "#10b981",
          color: "#fff",
          fontSize: "14px",
          padding: "8px 16px",
        },
        duration: 3000,
      });
    } catch (error) {
      console.error(
        "Failed to fetch data:",
        error.response?.data || error.message
      );
      toast.error(
        error.response?.data?.message || "Failed to load player stats",
        {
          position: "top-right",
          style: {
            background: "#f87171",
            color: "#fff",
            fontSize: "14px",
            padding: "8px 16px",
          },
          duration: 4000,
        }
      );
    } finally {
      setLoading(false);
    }
  }, [tournamentId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handle input changes locally
  const handleStatChange = (playerId, statType, value) => {
    setEditedStats((prev) => ({
      ...prev,
      [playerId]: {
        ...prev[playerId],
        [statType]: parseInt(value) || 0,
      },
    }));
  };

  // Save stats to backend
  const updatePlayerStat = async (playerId) => {
    try {
      const player = players.find((p) => p.player_id === playerId);
      const updatedStats = editedStats[playerId] || {};
      const goals =
        updatedStats.goals !== undefined
          ? updatedStats.goals
          : player.goals || 0;
      const assists =
        updatedStats.assists !== undefined
          ? updatedStats.assists
          : player.assists || 0;

      await ownerDashboardApi.storePlayerStats({
        tournament_id: tournamentId,
        player_id: playerId,
        goals,
        assists,
      });

      setPlayers((prev) =>
        prev.map((p) =>
          p.player_id === playerId ? { ...p, goals, assists } : p
        )
      );
      setEditedStats((prev) => {
        const { [playerId]: _, ...rest } = prev;
        return rest;
      });

      toast.success("Stats updated successfully", {
        position: "top-right",
        style: {
          background: "#10b981",
          color: "#fff",
          fontSize: "14px",
          padding: "8px 16px",
        },
        duration: 2000,
      });
    } catch (error) {
      console.error(
        "Failed to update stats:",
        error.response?.data || error.message
      );
      toast.error(error.response?.data?.message || "Failed to update stats", {
        position: "top-right",
        style: {
          background: "#f87171",
          color: "#fff",
          fontSize: "14px",
          padding: "8px 16px",
        },
        duration: 4000,
      });
    }
  };

  const filteredPlayers = players.filter(
    (p) =>
      (p.player_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.team || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.username || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aVal = a[sortConfig.key] || "";
    const bVal = b[sortConfig.key] || "";
    if (sortConfig.direction === "asc") {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <span className="text-gray-400">↕</span>;
    }
    return sortConfig.direction === "asc" ? (
      <span className="text-emerald-600">↑</span>
    ) : (
      <span className="text-emerald-600">↓</span>
    );
  };

  // Pagination logic
  const indexOfLastPlayer = currentPage * playersPerPage;
  const indexOfFirstPlayer = indexOfLastPlayer - playersPerPage;
  const currentPlayers = sortedPlayers.slice(
    indexOfFirstPlayer,
    indexOfLastPlayer
  );
  const totalPages = Math.ceil(sortedPlayers.length / playersPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <Loader2 className="animate-spin h-12 w-12 text-emerald-600 mx-auto" />
            <p className="mt-4 text-gray-600">Loading player stats...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-emerald-800 mb-8">
          Player Statistics
        </h1>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-6 md:items-center md:justify-between mb-6">
            <h3 className="text-xl font-semibold text-emerald-700">
              All Players Statistics
            </h3>
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search players, teams, or usernames..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-emerald-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {filteredPlayers.reduce(
                  (sum, p) => sum + Number(p.goals || 0),
                  0
                )}
              </div>
              <div className="text-sm text-emerald-700">Total Goals</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">
                {filteredPlayers.reduce(
                  (sum, p) => sum + Number(p.assists || 0),
                  0
                )}
              </div>
              <div className="text-sm text-blue-700">Total Assists</div>
            </div>
          </div>

          <div className="overflow-x-auto border border-emerald-200 rounded-lg">
            <table className="w-full border-collapse table-auto">
              <thead className="bg-emerald-50">
                <tr>
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("team")}
                  >
                    <div className="flex items-center justify-between">
                      Team
                      <SortIcon column="team" />
                    </div>
                  </th>
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("player_name")}
                  >
                    <div className="flex items-center justify-between">
                      Player
                      <SortIcon column="player_name" />
                    </div>
                  </th>
                  <th className="border-b border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800">
                    Photo
                  </th>
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("username")}
                  >
                    <div className="flex items-center justify-between">
                      Username
                      <SortIcon column="username" />
                    </div>
                  </th>
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("goals")}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Goals
                      <SortIcon column="goals" />
                    </div>
                  </th>
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("assists")}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Assists
                      <SortIcon column="assists" />
                    </div>
                  </th>
                  <th className="border-b border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentPlayers.map((playerData, index) => (
                  <tr
                    key={`${playerData.player_id}-${playerData.team}`}
                    className={`hover:bg-emerald-25 transition-colors ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    <td className="border-b border-gray-200 px-4 py-3">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full mr-3"></div>
                        <span className="font-medium text-emerald-700">
                          {playerData.team || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {playerData.player_name || "N/A"}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3">
                      <img
                        src={playerData.photo || FALLBACK_AVATAR}
                        alt={playerData.player_name || "Player"}
                        className="w-10 h-10 rounded-full object-cover"
                        onError={(e) => (e.target.src = FALLBACK_AVATAR)}
                      />
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3">
                      <span className="text-gray-600">
                        {playerData.username || "N/A"}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={
                          editedStats[playerData.player_id]?.goals !== undefined
                            ? editedStats[playerData.player_id].goals
                            : playerData.goals || 0
                        }
                        onChange={(e) =>
                          handleStatChange(
                            playerData.player_id,
                            "goals",
                            e.target.value
                          )
                        }
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={
                          editedStats[playerData.player_id]?.assists !==
                          undefined
                            ? editedStats[playerData.player_id].assists
                            : playerData.assists || 0
                        }
                        onChange={(e) =>
                          handleStatChange(
                            playerData.player_id,
                            "assists",
                            e.target.value
                          )
                        }
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3 text-center">
                      <button
                        onClick={() => updatePlayerStat(playerData.player_id)}
                        className="px-3 py-1 bg-emerald-500 text-white rounded hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <nav className="inline-flex rounded-md shadow">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => paginate(page)}
                      className={`px-4 py-2 mx-1 rounded-md text-sm font-medium ${
                        currentPage === page
                          ? "bg-emerald-500 text-white"
                          : "bg-white text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </nav>
            </div>
          )}

          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between text-sm text-gray-600">
            <div>
              Showing {currentPlayers.length} of {sortedPlayers.length} players
            </div>
            {searchTerm && (
              <div className="mt-2 md:mt-0">
                <button
                  onClick={() => setSearchTerm("")}
                  className="text-emerald-600 hover:text-emerald-800 underline"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Toaster />
    </div>
  );
};

export default PlayerTournamentStats;
