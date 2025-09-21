import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTournament } from "../../context/TournamentContext";
import tournamentApi from "../../services/tournaments/tournamentApi";
import { LoaderCircle, Boxes } from "lucide-react";

const TournamentGroupStage = () => {
  const { tournamentId } = useParams();
  const {
    tournament,
    loading: contextLoading,
    error: contextError,
  } = useTournament();
  const [groups, setGroups] = useState({});
  const [activeGroup, setActiveGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGroupStageData = async () => {
      if (!tournament?.id || isNaN(tournament.id)) {
        setError("Invalid tournament ID");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await tournamentApi.getPublicGroupStageData(
          tournament.id
        );
        setGroups(response.data.groups);
        setActiveGroup(Object.keys(response.data.groups)[0] || null);
        setLoading(false);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load group stage data"
        );
        setLoading(false);
      }
    };

    if (!contextLoading && !contextError) {
      fetchGroupStageData();
    }
  }, [tournament?.id, contextLoading, contextError]);

  const getGroupProgress = (group) => {
    const totalMatches = group.matches.length;
    const playedMatches = group.matches.filter((m) => m.played).length;
    return { played: playedMatches, total: totalMatches };
  };

  const MatchesView = ({ groupKey, group }) => {
    return (
      <div className="space-y-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold text-emerald-700 mb-4">
            {groupKey} - Matches
          </h3>
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-[#007A55] scrollbar-track-gray-200">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-emerald-50">
                  <th className="border border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800">
                    Match
                  </th>
                  <th className="border border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800">
                    Team 1
                  </th>
                  <th className="border border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800">
                    Score
                  </th>
                  <th className="border border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800">
                    Team 2
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.matches.map((match, index) => (
                  <tr key={match.id} className="hover:bg-emerald-25">
                    <td className="border border-emerald-200 px-4 py-3 font-medium text-gray-700">
                      Match {index + 1}
                    </td>
                    <td className="border border-emerald-200 px-4 py-3 text-center font-medium text-emerald-700">
                      {match.team1}
                    </td>
                    <td className="border border-emerald-200 px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="w-12 px-2 py-1 border border-gray-300 rounded text-center text-sm">
                          {match.score1 || "0"}
                        </span>
                        <span className="text-gray-500 font-bold">-</span>
                        <span className="w-12 px-2 py-1 border border-gray-300 rounded text-center text-sm">
                          {match.score2 || "0"}
                        </span>
                      </div>
                    </td>
                    <td className="border border-emerald-200 px-4 py-3 text-center font-medium text-emerald-700">
                      {match.team2}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold text-emerald-700 mb-4">
            {groupKey} - Standings
          </h3>
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-[#007A55] scrollbar-track-gray-200">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-emerald-50">
                  <th className="border border-emerald-200 px-3 py-3 text-left font-semibold text-emerald-800">
                    Pos
                  </th>
                  <th className="border border-emerald-200 px-4 py-3 text-left font-semibold text-emerald-800">
                    Team
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    P
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    W
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    D
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    L
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    GF
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    GA
                  </th>
                  <th className="border border-emerald-200 px-2 py-3 text-center font-semibold text-emerald-800">
                    GD
                  </th>
                  <th className="border border-emerald-200 px-3 py-3 text-center font-semibold text-emerald-800">
                    Pts
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.standings.map((standing, index) => (
                  <tr
                    key={standing.team}
                    className={`hover:bg-emerald-25 ${
                      index < 2 ? "bg-green-50" : "bg-red-50"
                    }`}
                  >
                    <td className="border border-emerald-200 px-3 py-3 text-center font-bold text-gray-700">
                      {standing.position}
                    </td>
                    <td className="border border-emerald-200 px-4 py-3 font-medium text-emerald-700">
                      {standing.team}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center">
                      {standing.played}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center">
                      {standing.wins}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center">
                      {standing.draws}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center">
                      {standing.losses}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center">
                      {standing.goalsFor}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center">
                      {standing.goalsAgainst}
                    </td>
                    <td className="border border-emerald-200 px-2 py-3 text-center font-semibold">
                      {standing.goalDifference > 0 ? "+" : ""}
                      {standing.goalDifference}
                    </td>
                    <td className="border border-emerald-200 px-3 py-3 text-center font-bold text-emerald-800">
                      {standing.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-200 rounded"></div>
                <span>Qualified (Top 2)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-200 rounded"></div>
                <span>Eliminated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading || contextLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#007A55]" />
        <span className="ml-2 text-gray-700">Loading group stage...</span>
      </div>
    );
  }

  if (error || contextError) {
    return (
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center">
            <div className="text-center">
              <Boxes className="w-16 h-16 mx-auto mb-4" />
              <p className="">
                {error || contextError || "Failed to load group stage data"}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!activeGroup) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 text-center text-gray-600">
        <p>No group stage data available yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-4">
        <h2 className="text-lg font-semibold text-emerald-700 mb-2">
          Select Group
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {Object.keys(groups).map((groupKey) => {
            const progress = getGroupProgress(groups[groupKey]);
            const isComplete = progress.played === progress.total;
            return (
              <button
                key={groupKey}
                onClick={() => setActiveGroup(groupKey)}
                className={`relative px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  activeGroup === groupKey
                    ? "bg-emerald-600 text-white shadow-lg"
                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                }`}
              >
                {groupKey}
                <div className="text-xs mt-1">
                  {progress.played}/{progress.total}
                </div>
                {isComplete && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <MatchesView groupKey={activeGroup} group={groups[activeGroup]} />

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold text-emerald-700 mb-4">
          Tournament Progress
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {Object.keys(groups).map((groupKey) => {
            const progress = getGroupProgress(groups[groupKey]);
            const percentage = (progress.played / progress.total) * 100;
            return (
              <div key={groupKey} className="text-center">
                <div className="text-sm font-semibold text-gray-700 mb-2">
                  Group {groupKey}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-600">
                  {progress.played}/{progress.total}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TournamentGroupStage;
