import React, { useState, useEffect } from "react";
import {
  Trophy,
  Target,
  Users,
  Star,
  Calendar,
  MapPin,
  Clock,
  Loader2,
  Info,
} from "lucide-react";
import MatchApi from "../../services/matches/matchApi";
import { useParams } from "react-router-dom";

const MatchStats = () => {
  const { matchId } = useParams();
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  console.log("MatchStats component rendered, matchId:", matchId);

  useEffect(() => {
    const fetchMatchStats = async () => {
      console.log("Fetching stats for matchId:", matchId);
      if (!matchId) {
        console.error("No matchId provided");
        setError("No match ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await MatchApi.getMatchStats(matchId);
        console.log("API Response:", response.data);
        setMatchData(response.data);
        console.log("matchData set to:", response.data);
      } catch (err) {
        console.error("Error fetching match stats:", err);
        setError(
          err.response?.data?.message || "Failed to fetch match statistics"
        );
      } finally {
        console.log("Finally block, loading set to false");
        setLoading(false);
      }
    };

    fetchMatchStats();
  }, [matchId]);

  // Separate players by team
  const getTeamPlayers = (team) => {
    if (!matchData?.players) return [];
    return matchData.players.filter((player) => player.team === team);
  };

  // Generate avatar URL for players
  const getPlayerAvatar = (player) => {
    if (
      player.player_photo &&
      player.player_photo !== ".jpg" &&
      player.player_photo !== null
    ) {
      return player.player_photo;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      player.name
    )}&background=${player.is_mvp ? "059669" : "6b7280"}&color=fff&size=40`;
  };

  const PlayerRow = ({ player, index }) => (
    <div
      className={`flex items-center justify-between py-3 px-4 ${
        player.is_mvp
          ? "bg-emerald-50"
          : index % 2 === 0
          ? "bg-gray-50"
          : "bg-white"
      } hover:bg-emerald-50/80 transition-colors`}
    >
      <div className="flex items-center space-x-3 flex-1">
        <div className="relative">
          <img
            src={getPlayerAvatar(player)}
            alt={player.name}
            className="w-10 h-10 rounded-full"
          />
          {player.is_mvp === 1 && (
            <div className="absolute -top-1 -right-1 bg-emerald-500 rounded-full p-0.5">
              <Star className="w-3 h-3 text-white fill-current" />
            </div>
          )}
        </div>
        <div>
          <p className="font-medium text-gray-900 text-sm">{player.name}</p>
          {player.is_mvp === 1 && (
            <span className="text-xs text-emerald-600 font-medium">MVP</span>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="text-center min-w-[40px]">
          <p className="text-lg font-semibold text-gray-900">
            {player.goals || 0}
          </p>
          <p className="text-xs text-gray-500">Goals</p>
        </div>
        <div className="text-center min-w-[40px]">
          <p className="text-lg font-semibold text-gray-900">
            {player.assists || 0}
          </p>
          <p className="text-xs text-gray-500">Assists</p>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
          <span className="text-gray-600">Loading match statistics...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-2">Error</div>
          <div className="text-gray-600">{error}</div>
        </div>
      </div>
    );
  }

  if (!matchData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">No match data available</div>
      </div>
    );
  }

  const teamAPlayers = getTeamPlayers("A");
  const teamBPlayers = getTeamPlayers("B");
  const mvpPlayer = matchData.players?.find((player) => player.is_mvp === 1);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">Match Result</h1>
              <div className="relative group">
                <Info className="w-5 h-5 text-gray-400 hover:text-emerald-600 cursor-help transition-colors" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10 ">
                  <div className="text-center">
                    <div className="font-medium mb-1">
                      Player Statistics Info
                    </div>
                    <div className="text-xs text-gray-300">
                      - A Guest Player is an individual invited by the host to
                      participate in a match without a registered account on the
                      platform.
                      <br />
                      - A Guest Player's scores, such as goals or assists,
                      cannot be recorded.
                      <br />- An Empty slot indicates that the match began with
                      fewer players than required.
                    </div>
                  </div>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
            <p className="text-gray-500">Final Statistics</p>
          </div>

          {/* Score Display */}
          <div className="bg-white rounded-2xl p-8 mb-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-center space-x-8">
              {/* Team A */}
              <div className="text-center flex-1">
                <div
                  className={`flex items-center justify-center space-x-3 mb-4 ${
                    matchData.team_a_score > matchData.team_b_score
                      ? "text-emerald-600"
                      : "text-gray-700"
                  }`}
                >
                  {matchData.team_a_score > matchData.team_b_score && (
                    <Trophy className="w-6 h-6 text-emerald-600" />
                  )}
                  <h2 className="text-2xl font-bold">Team A</h2>
                </div>
                <div
                  className={`text-6xl font-bold ${
                    matchData.team_a_score > matchData.team_b_score
                      ? "text-emerald-600"
                      : "text-gray-400"
                  }`}
                >
                  {matchData.team_a_score}
                </div>
              </div>

              {/* VS */}
              <div className="text-center px-8">
                <div className="text-2xl font-bold text-gray-400 mb-2">VS</div>
                <div className="w-px h-16 bg-gray-200 mx-auto"></div>
              </div>

              {/* Team B */}
              <div className="text-center flex-1">
                <div
                  className={`flex items-center justify-center space-x-3 mb-4 ${
                    matchData.team_b_score > matchData.team_a_score
                      ? "text-emerald-600"
                      : "text-gray-700"
                  }`}
                >
                  {matchData.team_b_score > matchData.team_a_score && (
                    <Trophy className="w-6 h-6 text-emerald-600" />
                  )}
                  <h2 className="text-2xl font-bold">Team B</h2>
                </div>
                <div
                  className={`text-6xl font-bold ${
                    matchData.team_b_score > matchData.team_a_score
                      ? "text-emerald-600"
                      : "text-gray-400"
                  }`}
                >
                  {matchData.team_b_score}
                </div>
              </div>
            </div>

            {/* Match Result Text */}
            <div className="text-center mt-6 pt-6 border-t border-gray-200">
              <p className="text-emerald-600 font-semibold text-lg">
                {matchData.result === "team_a_win"
                  ? "Team A Wins!"
                  : matchData.result === "team_b_win"
                  ? "Team B Wins!"
                  : "Draw!"}
              </p>
            </div>
          </div>

          {/* Match Details */}
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>{matchData.match_date}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{matchData.start_time}</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4" />
              <span>
                {matchData.pitch_name}, {matchData.city_name}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{matchData.duration_minutes} min</span>
            </div>
          </div>
        </div>
      </div>

      {/* Teams */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Team A */}
          <div
            className={`rounded-lg shadow-sm border ${
              matchData.team_a_score > matchData.team_b_score
                ? "border-emerald-500"
                : "border-gray-200"
            }`}
          >
            <div className="bg-emerald-500 text-white px-6 py-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {matchData.team_a_score > matchData.team_b_score && (
                    <Trophy className="w-5 h-5 text-white" />
                  )}
                  <h2 className="text-lg font-semibold">Team A</h2>
                  {matchData.team_a_score > matchData.team_b_score && (
                    <span className="bg-white/20 px-2 py-1 rounded-full text-xs font-medium">
                      WINNER
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold">{matchData.team_a_score}</div>
                    <div className="text-emerald-100">Goals</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold">
                      {
                        teamAPlayers.filter((p) => p.assists && p.assists > 0)
                          .length
                      }
                    </div>
                    <div className="text-emerald-100">Assists</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {teamAPlayers.map((player, index) => (
                <PlayerRow
                  key={player.id || index}
                  player={player}
                  index={index}
                />
              ))}
            </div>
          </div>

          {/* Team B */}
          <div
            className={`bg-white rounded-lg shadow-sm border ${
              matchData.team_b_score > matchData.team_a_score
                ? "border-emerald-500"
                : "border-gray-200"
            }`}
          >
            <div className="bg-emerald-500 text-white px-6 py-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {matchData.team_b_score > matchData.team_a_score && (
                    <Trophy className="w-5 h-5 text-white" />
                  )}
                  <h2 className="text-lg font-semibold">Team B</h2>
                  {matchData.team_b_score > matchData.team_a_score && (
                    <span className="bg-white/20 px-2 py-1 rounded-full text-xs font-medium">
                      WINNER
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="text-center">
                    <div className="font-bold">{matchData.team_b_score}</div>
                    <div className="text-emerald-100">Goals</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold">
                      {
                        teamBPlayers.filter((p) => p.assists && p.assists > 0)
                          .length
                      }
                    </div>
                    <div className="text-emerald-100">Assists</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {teamBPlayers.map((player, index) => (
                <PlayerRow
                  key={player.id || index}
                  player={player}
                  index={index}
                />
              ))}
            </div>
          </div>
        </div>

        {/* MVP Highlight */}
        {mvpPlayer && (
          <div className="mt-8">
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 rounded-full p-3">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-emerald-100 text-sm font-medium">
                      MATCH MVP
                    </p>
                    <p className="text-white text-xl font-bold">
                      {mvpPlayer.name}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-4 text-white">
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {mvpPlayer.goals || 0}
                      </div>
                      <div className="text-emerald-100 text-xs">GOALS</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {mvpPlayer.assists || 0}
                      </div>
                      <div className="text-emerald-100 text-xs">ASSISTS</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchStats;
