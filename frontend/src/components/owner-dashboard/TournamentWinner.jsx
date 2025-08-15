import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";
import { Loader2, Trophy, Crown } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const TournamentWinner = () => {
  const { tournamentId } = useParams();
  const [winner, setWinner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWinner = async () => {
      try {
        setLoading(true);
        const response = await ownerDashboardApi.getTournamentWinner(
          tournamentId
        );
        setWinner(response.data);
        console.log(response.data);
        setLoading(false);
      } catch (error) {
        console.error(
          "Failed to fetch tournament winner:",
          error.response?.data || error.message
        );
        toast.error(
          error.response?.data?.message || "Failed to load tournament winner",
          {
            position: "top-right",
            style: {
              background: "#ef4444",
              color: "#fff",
              fontSize: "14px",
              padding: "12px 16px",
            },
            duration: 4000,
          }
        );
        setLoading(false);
      }
    };

    fetchWinner();
  }, [tournamentId]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-3 text-sm text-gray-600">
            Loading tournament winner...
          </p>
        </div>
      </div>
    );
  }

  if (!winner) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center">
          <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">
            No winner available yet. Complete the tournament to see the winner.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="bg-white rounded-lg shadow-sm border">
        {/* Header */}
        <div className="border-b bg-gradient-to-r from-emerald-50 to-white px-6 py-4 rounded-t-lg">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-emerald-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              Tournament Champion
            </h2>
          </div>
        </div>

        {/* Winner Content with Background */}
        <div className="p-6 relative overflow-hidden bg-gradient-to-br from-emerald-50/30 via-yellow-50/20 to-blue-50/30">
          {/* Animated Background Layer */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Main Trophy Background */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-10">
              <div className="w-64 h-64 relative animate-pulse">
                <div className="absolute inset-0 bg-gradient-to-t from-yellow-300 via-yellow-400 to-yellow-500 rounded-t-full opacity-60"></div>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-48 h-8 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-lg opacity-70"></div>
                <div className="absolute top-8 left-0 w-8 h-16 bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-l-full opacity-60"></div>
                <div className="absolute top-8 right-0 w-8 h-16 bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-r-full opacity-60"></div>
              </div>
            </div>

            {/* Floating Stars with better visibility */}
            <div
              className="absolute top-8 left-8 animate-bounce text-yellow-400 opacity-40"
              style={{ animationDelay: "0s", animationDuration: "2s" }}
            >
              ⭐
            </div>
            <div
              className="absolute top-12 right-12 animate-bounce text-yellow-400 opacity-40"
              style={{ animationDelay: "0.5s", animationDuration: "2.5s" }}
            >
              ✨
            </div>
            <div
              className="absolute bottom-16 left-16 animate-bounce text-yellow-400 opacity-40"
              style={{ animationDelay: "1s", animationDuration: "3s" }}
            >
              🌟
            </div>
            <div
              className="absolute bottom-8 right-8 animate-bounce text-yellow-400 opacity-40"
              style={{ animationDelay: "1.5s", animationDuration: "2.5s" }}
            >
              ⭐
            </div>
            <div
              className="absolute top-20 left-1/2 animate-bounce text-yellow-400 opacity-40"
              style={{ animationDelay: "2s", animationDuration: "2s" }}
            >
              ✨
            </div>

            {/* Confetti Particles - More Visible */}
            <div
              className="absolute top-4 left-1/4 w-3 h-3 bg-emerald-400 opacity-30 rounded-full animate-ping"
              style={{ animationDelay: "0.2s" }}
            ></div>
            <div
              className="absolute top-6 right-1/4 w-2 h-6 bg-yellow-400 opacity-30 animate-ping"
              style={{ animationDelay: "0.7s" }}
            ></div>
            <div
              className="absolute bottom-4 left-1/3 w-4 h-2 bg-blue-400 opacity-30 animate-ping"
              style={{ animationDelay: "1.2s" }}
            ></div>
            <div
              className="absolute bottom-6 right-1/3 w-3 h-3 bg-purple-400 opacity-30 rounded-full animate-ping"
              style={{ animationDelay: "0.9s" }}
            ></div>
            <div
              className="absolute top-1/3 left-12 w-2 h-4 bg-pink-400 opacity-30 animate-ping"
              style={{ animationDelay: "1.4s" }}
            ></div>
            <div
              className="absolute top-1/3 right-16 w-3 h-2 bg-indigo-400 opacity-30 animate-ping"
              style={{ animationDelay: "0.4s" }}
            ></div>

            {/* Celebration Rays */}
            <div
              className="absolute top-0 left-1/4 w-2 h-full bg-gradient-to-b from-emerald-300/20 via-emerald-200/10 to-transparent animate-pulse"
              style={{ animationDelay: "0.3s" }}
            ></div>
            <div
              className="absolute top-0 right-1/4 w-2 h-full bg-gradient-to-b from-yellow-300/20 via-yellow-200/10 to-transparent animate-pulse"
              style={{ animationDelay: "0.8s" }}
            ></div>
            <div
              className="absolute top-0 left-1/2 w-1 h-full bg-gradient-to-b from-blue-300/20 via-blue-200/10 to-transparent animate-pulse"
              style={{ animationDelay: "1.3s" }}
            ></div>

            {/* Floating Circles */}
            <div
              className="absolute top-1/4 left-8 w-12 h-12 border-2 border-emerald-300/20 rounded-full animate-spin"
              style={{ animationDuration: "8s" }}
            ></div>
            <div
              className="absolute bottom-1/4 right-12 w-8 h-8 border-2 border-yellow-300/20 rounded-full animate-spin"
              style={{ animationDuration: "6s", animationDirection: "reverse" }}
            ></div>
          </div>

          {/* Content Layer */}
          <div className="relative">
            {/* Team Name */}
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {winner.team?.team_name || "Champion Team"}
              </h3>
              <div className="w-16 h-0.5 bg-emerald-500 mx-auto"></div>
            </div>

            {/* Team Members */}
            <div>
              <h4 className="text-lg font-medium text-gray-800 mb-4 text-center">
                Team Members
              </h4>

              {winner.players && winner.players.length > 0 ? (
                <div className="flex justify-center">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-2xl">
                    {winner.players.map((player, index) => {
                      const isCaption =
                        player.user_id === winner.team?.captain_id;
                      const initials =
                        player.first_name && player.last_name
                          ? `${player.first_name.charAt(
                              0
                            )}${player.last_name.charAt(0)}`
                          : player.username?.charAt(0).toUpperCase() || "P";

                      return (
                        <div
                          key={player.user_id || index}
                          className="flex flex-col items-center text-center"
                        >
                          {/* Player Avatar */}
                          <div className="relative mb-2">
                            {player.photo ? (
                              <img
                                src={"http://localhost:8000/" + player.photo}
                                alt={player.player_name}
                                className="w-12 h-12 rounded-full object-cover border-2 border-emerald-300"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center border-2 border-emerald-300">
                                <span className="text-white font-medium text-sm">
                                  {initials}
                                </span>
                              </div>
                            )}
                            {isCaption && (
                              <div className="absolute -top-1 -right-1">
                                <Crown className="h-4 w-4 text-emerald-600" />
                              </div>
                            )}
                          </div>

                          {/* Player Info */}
                          <div>
                            <div className="font-medium text-gray-900 text-sm leading-tight">
                              {player.player_name ||
                                player.username ||
                                "Player"}
                            </div>
                            {player.username && (
                              <div className="text-gray-500 text-xs mt-0.5">
                                @{player.username}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-gray-400 mb-2">
                    <Trophy className="h-8 w-8 mx-auto" />
                  </div>
                  <p className="text-sm text-gray-500">
                    No player information available
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentWinner;
