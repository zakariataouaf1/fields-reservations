import React, { useState } from "react";
import { NavLink } from "react-router-dom";

const StorePlayersData = () => {
  const teamPlayers = {
    "Manchester City": [
      "De Bruyne",
      "Haaland",
      "Foden",
      "Rodri",
      "Stones",
      "Walker",
      "Grealish",
      "Silva",
    ],
    Liverpool: [
      "Salah",
      "Mané",
      "Van Dijk",
      "Henderson",
      "Alisson",
      "Robertson",
      "Alexander-Arnold",
      "Fabinho",
    ],
    Arsenal: [
      "Saka",
      "Martinelli",
      "Odegaard",
      "Rice",
      "Saliba",
      "Ramsdale",
      "Jesus",
      "White",
    ],
    Chelsea: [
      "Sterling",
      "Mount",
      "James",
      "Silva",
      "Kante",
      "Chilwell",
      "Havertz",
      "Mendy",
    ],
    "Real Madrid": [
      "Benzema",
      "Vinicius",
      "Modric",
      "Kroos",
      "Ramos",
      "Courtois",
      "Casemiro",
      "Carvajal",
    ],
    Barcelona: [
      "Messi",
      "Pedri",
      "Gavi",
      "Lewandowski",
      "Ter Stegen",
      "Pique",
      "Alba",
      "De Jong",
    ],
    "Atletico Madrid": [
      "Griezmann",
      "Suarez",
      "Koke",
      "Oblak",
      "Gimenez",
      "Carrasco",
      "Llorente",
      "Savic",
    ],
    Sevilla: [
      "Ocampos",
      "Rakitic",
      "Bono",
      "Kounde",
      "Navas",
      "Gomez",
      "Lamela",
      "Acuna",
    ],
    "Bayern Munich": [
      "Lewandowski",
      "Muller",
      "Neuer",
      "Kimmich",
      "Davies",
      "Goretzka",
      "Sane",
      "Upamecano",
    ],
    "Borussia Dortmund": [
      "Haaland",
      "Reus",
      "Bellingham",
      "Sancho",
      "Hummels",
      "Guerreiro",
      "Witsel",
      "Kobel",
    ],
    "RB Leipzig": [
      "Werner",
      "Nkunku",
      "Gulacsi",
      "Upamecano",
      "Sabitzer",
      "Forsberg",
      "Laimer",
      "Klostermann",
    ],
    "Bayer Leverkusen": [
      "Diaby",
      "Wirtz",
      "Hradecky",
      "Tah",
      "Palacios",
      "Demirbay",
      "Schick",
      "Frimpong",
    ],
    PSG: [
      "Mbappe",
      "Neymar",
      "Messi",
      "Verratti",
      "Marquinhos",
      "Donnarumma",
      "Hakimi",
      "Ramos",
    ],
    Marseille: [
      "Payet",
      "Milik",
      "Pau Lopez",
      "Saliba",
      "Rongier",
      "Gerson",
      "Guendouzi",
      "Clauss",
    ],
    Lyon: [
      "Lacazette",
      "Paqueta",
      "Lopes",
      "Lukeba",
      "Aouar",
      "Caqueret",
      "Dembele",
      "Gusto",
    ],
    Monaco: [
      "Ben Yedder",
      "Golovin",
      "Nubel",
      "Disasi",
      "Tchouameni",
      "Fofana",
      "Diop",
      "Henrique",
    ],
  };

  const [groups, setGroups] = useState({
    A: {
      teams: ["Manchester City", "Liverpool", "Arsenal", "Chelsea"],
      matches: [],
      standings: [],
      playerStats: {},
    },
    B: {
      teams: ["Real Madrid", "Barcelona", "Atletico Madrid", "Sevilla"],
      matches: [],
      standings: [],
      playerStats: {},
    },
    C: {
      teams: [
        "Bayern Munich",
        "Borussia Dortmund",
        "RB Leipzig",
        "Bayer Leverkusen",
      ],
      matches: [],
      standings: [],
      playerStats: {},
    },
    D: {
      teams: ["PSG", "Marseille", "Lyon", "Monaco"],
      matches: [],
      standings: [],
      playerStats: {},
    },
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  const getAllPlayers = () => {
    const allPlayers = [];
    Object.keys(groups).forEach((groupKey) => {
      const group = groups[groupKey];
      group.teams.forEach((team) => {
        teamPlayers[team].forEach((player) => {
          const stats = group.playerStats[team]?.[player] || {
            goals: 0,
            assists: 0,
            matches: 0,
          };
          allPlayers.push({
            group: groupKey,
            team,
            player,
            goals: stats.goals,
            assists: stats.assists,
            matches: stats.matches,
          });
        });
      });
    });
    return allPlayers;
  };

  const filteredPlayers = getAllPlayers().filter(
    (p) =>
      p.player.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.team.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.group.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    if (!sortConfig.key) return 0;

    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];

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

  const updatePlayerStat = (groupKey, team, player, statType, value) => {
    setGroups((prev) => {
      const newGroups = { ...prev };
      if (!newGroups[groupKey].playerStats[team]) {
        newGroups[groupKey].playerStats[team] = {};
      }
      if (!newGroups[groupKey].playerStats[team][player]) {
        newGroups[groupKey].playerStats[team][player] = {
          goals: 0,
          assists: 0,
          matches: 0,
        };
      }

      newGroups[groupKey].playerStats[team][player][statType] =
        parseInt(value) || 0;

      return newGroups;
    });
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-8">
      <nav className="bg-emerald-700 text-white p-4 rounded-lg shadow-lg mb-8">
        <div className="max-w-7xl mx-auto flex space-x-4">
          <NavLink
            to="/group-stage"
            className={({ isActive }) =>
              `px-4 py-2 rounded-md font-medium transition-all duration-200 ${
                isActive
                  ? "bg-emerald-900 text-white"
                  : "text-emerald-100 hover:bg-emerald-600"
              }`
            }
          >
            Group Stage
          </NavLink>
          <NavLink
            to="/player-stats"
            className={({ isActive }) =>
              `px-4 py-2 rounded-md font-medium transition-all duration-200 ${
                isActive
                  ? "bg-emerald-900 text-white"
                  : "text-emerald-100 hover:bg-emerald-600"
              }`
            }
          >
            Player Stats
          </NavLink>
        </div>
      </nav>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-emerald-800 mb-8">
          Player Statistics
        </h1>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <h3 className="text-xl font-semibold text-emerald-700 mb-4 md:mb-0">
              All Players Statistics
            </h3>

            <div className="relative">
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
                placeholder="Search players, teams, or groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-emerald-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {filteredPlayers.reduce((sum, p) => sum + p.goals, 0)}
              </div>
              <div className="text-sm text-emerald-700">Total Goals</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">
                {filteredPlayers.reduce((sum, p) => sum + p.assists, 0)}
              </div>
              <div className="text-sm text-blue-700">Total Assists</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-600">
                {
                  filteredPlayers.filter((p) => p.goals > 0 || p.assists > 0)
                    .length
                }
              </div>
              <div className="text-sm text-purple-700">Active Players</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {filteredPlayers.length}
              </div>
              <div className="text-sm text-yellow-700">Total Players</div>
            </div>
          </div>

          <div className="overflow-x-auto border border-emerald-200 rounded-lg">
            <table className="w-full border-collapse">
              <thead className="bg-emerald-50">
                <tr>
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("group")}
                  >
                    <div className="flex items-center justify-between">
                      Group
                      <SortIcon column="group" />
                    </div>
                  </th>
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
                    onClick={() => handleSort("player")}
                  >
                    <div className="flex items-center justify-between">
                      Player Name
                      <SortIcon column="player" />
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
                  <th
                    className="border-b border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800 cursor-pointer hover:bg-emerald-100 transition-colors"
                    onClick={() => handleSort("matches")}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Matches
                      <SortIcon column="matches" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedPlayers.map((playerData, index) => (
                  <tr
                    key={`${playerData.group}-${playerData.team}-${playerData.player}`}
                    className={`hover:bg-emerald-25 transition-colors ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50"
                    }`}
                  >
                    <td className="border-b border-gray-200 px-4 py-3">
                      <span className="font-medium text-emerald-700">
                        {playerData.group}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full mr-3"></div>
                        <span className="font-medium text-emerald-700">
                          {playerData.team}
                        </span>
                      </div>
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {playerData.player}
                      </span>
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3 text-center">
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={playerData.goals}
                        onChange={(e) =>
                          updatePlayerStat(
                            playerData.group,
                            playerData.team,
                            playerData.player,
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
                        value={playerData.assists}
                        onChange={(e) =>
                          updatePlayerStat(
                            playerData.group,
                            playerData.team,
                            playerData.player,
                            "assists",
                            e.target.value
                          )
                        }
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="border-b border-gray-200 px-4 py-3 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {playerData.matches}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between text-sm text-gray-600">
            <div>
              Showing {sortedPlayers.length} of {getAllPlayers().length} players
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
    </div>
  );
};

export default StorePlayersData;
