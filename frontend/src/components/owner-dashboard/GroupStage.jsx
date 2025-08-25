import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";
import { Boxes } from "lucide-react";

const GroupStage = () => {
  const { tournamentId } = useParams();
  const [groups, setGroups] = useState({});
  const [activeGroup, setActiveGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGroupStageData = async () => {
      try {
        setLoading(true);
        const response = await ownerDashboardApi.getGroupStageData(
          tournamentId
        );
        setGroups(response.data.groups);

        setActiveGroup(Object.keys(response.data.groups)[0] || null);
        setLoading(false);
      } catch (err) {
        setError("The tournament doesnt have a group stage ");
        setLoading(false);
      }
    };
    fetchGroupStageData();
  }, [tournamentId]);

  const updateMatchResult = async (
    groupKey,
    matchId,
    score1,
    score2,
    team1Id,
    team2Id,
    matchday
  ) => {
    try {
      const groupId = groups[groupKey].group_id;
      await ownerDashboardApi.storeGroupStageData({
        tournament_id: tournamentId,
        group_id: groupId,
        match_id: matchId,
        team_a_id: team1Id,
        team_b_id: team2Id,
        team_a_score: parseInt(score1) || 0,
        team_b_score: parseInt(score2) || 0,
        matchday,
      });
      const response = await ownerDashboardApi.getGroupStageData(tournamentId);
      setGroups(response.data.groups);
    } catch (err) {
      console.error("Failed to store match result:", err);
    }
  };

  const generateBrackets = async () => {
    try {
      await ownerDashboardApi.generateBrackets(tournamentId);
      const response = await ownerDashboardApi.getGroupStageData(tournamentId);
      setGroups(response.data.groups);
      alert("Elimination brackets generated successfully!");
    } catch (err) {
      console.error("Failed to generate brackets:", err);
      alert(
        "Failed to generate brackets: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  const allGroupsComplete = () => {
    return Object.values(groups).every((group) => {
      const progress = getGroupProgress(group);
      return progress.played === progress.total;
    });
  };

  const MatchesView = ({ groupKey, group }) => {
    return (
      <div className="space-y-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold text-emerald-700 mb-4">
            {groupKey} - Matches
          </h3>
          <div className="overflow-x-auto">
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
                  <MatchRow
                    key={match.id}
                    match={match}
                    index={index}
                    groupKey={groupKey}
                    updateMatchResult={updateMatchResult}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold text-emerald-700 mb-4">
            {groupKey} - Standings
          </h3>
          <div className="overflow-x-auto">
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

  const MatchRow = ({ match, index, groupKey, updateMatchResult }) => {
    const [score1, setScore1] = useState(match.score1);
    const [score2, setScore2] = useState(match.score2);

    const handleSubmit = () => {
      if (score1 !== "" && score2 !== "") {
        updateMatchResult(
          groupKey,
          match.id,
          score1,
          score2,
          match.team1Id,
          match.team2Id,
          match.matchday
        );
      }
    };

    return (
      <tr className="hover:bg-emerald-25">
        <td className="border border-emerald-200 px-4 py-3 font-medium text-gray-700">
          Match {index + 1}
        </td>
        <td className="border border-emerald-200 px-4 py-3 text-center font-medium text-emerald-700">
          {match.team1}
        </td>
        <td className="border border-emerald-200 px-4 py-3 text-center">
          <div className="flex items-center justify-center gap-2">
            <input
              type="number"
              min="0"
              max="20"
              value={score1}
              onChange={(e) => setScore1(e.target.value)}
              className="w-12 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="0"
            />
            <span className="text-gray-500 font-bold">-</span>
            <input
              type="number"
              min="0"
              max="20"
              value={score2}
              onChange={(e) => setScore2(e.target.value)}
              className="w-12 px-2 py-1 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="0"
            />
            <button
              onClick={handleSubmit}
              className="ml-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200 text-sm"
              disabled={score1 === "" || score2 === ""}
            >
              Save
            </button>
          </div>
        </td>
        <td className="border border-emerald-200 px-4 py-3 text-center font-medium text-emerald-700">
          {match.team2}
        </td>
      </tr>
    );
  };

  const getGroupProgress = (group) => {
    const totalMatches = group.matches.length;
    const playedMatches = group.matches.filter((m) => m.played).length;
    return { played: playedMatches, total: totalMatches };
  };

  if (loading) {
    return <div className="text-center p-8">Loading...</div>;
  }

  if (error) {
    return (
      <div className="">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center ">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 max-w-md w-full text-center">
              <Boxes className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <p className="text-yellow-700 text-sm leading-relaxed">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!activeGroup) {
    return <div className="text-center p-8">No groups available</div>;
  }

  return (
    <>
      {/* Group Selection and Generate Brackets */}
      <div className="mb-8 bg-white rounded-lg shadow-lg p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-emerald-700 mb-2">
              Select Group
            </h2>
            <div className="grid grid-cols-4 md:grid-cols-4 gap-2">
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
          <div>
            <button
              onClick={generateBrackets}
              disabled={!allGroupsComplete()}
              className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                allGroupsComplete()
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Generate Brackets
            </button>
          </div>
        </div>
      </div>

      {/* Group Stage Content */}
      <MatchesView groupKey={activeGroup} group={groups[activeGroup]} />

      <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold text-emerald-700 mb-4">
          Tournament Progress
        </h3>
        <div className="grid grid-cols-4 md:grid-cols-4 gap-4">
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
    </>
  );
};

export default GroupStage;
