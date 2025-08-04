import React from "react";
import { NavLink } from "react-router-dom";
import { usePlayerProfile } from "../../context/PlayerProfileContext";
import { Spinner } from "../ui/spinner";

export default function PlayerMatches() {
  const { profile, loading, error, fetchPlayerOverview } = usePlayerProfile();

  // Handle loading and error states
  if (loading) {
    return (
      <div className="text-center text-gray-600 py-8">
        Loading matches ...
        <Spinner size="medium" className={"text-emerald-500"} />
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-600 py-8">Error: {error}</div>;
  }

  if (!profile || !profile.matches) {
    return (
      <div className="text-center text-gray-600 py-8">
        No matches data available
      </div>
    );
  }

  const { matches } = profile;

  return (
    <div className="mx-auto p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Match History</h2>

      <div className="grid gap-4">
        {matches.length > 0 ? (
          matches.map((match) => (
            <NavLink
              key={match.match_id}
              to={`/matches/${match.match_code}`}
              className="block "
            >
              <div
                className={`p-6 bg-white rounded-xl shadow-sm border-l-4 hover:shadow-md cursor-pointer ${
                  match.user_won
                    ? "border-green-500 hover:border-green-600"
                    : "border-red-500 hover:border-red-600"
                }`}
              >
                <div className="flex items-center justify-between">
                  {/* Left side - Avatar and Match Info */}
                  <div className="flex items-center space-x-4">
                    {/* Pitch Avatar Placeholder */}
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-gray-600">
                        {match.pitch_name.charAt(0)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {match.pitch_name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Match #{match.match_code}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(match.match_date).toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Right side - Stats and Result */}
                  <div className="flex items-center space-x-6">
                    {/* Stats */}
                    <div className="text-center">
                      <p className="text-sm text-gray-500">Goals</p>
                      <p className="text-xl font-bold text-gray-900">
                        {match.goals}
                      </p>
                    </div>

                    <div className="text-center">
                      <p className="text-sm text-gray-500">Assists</p>
                      <p className="text-xl font-bold text-gray-900">
                        {match.assists}
                      </p>
                    </div>

                    {/* Result Badge */}
                    <div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${
                          match.user_won
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {match.user_won ? "WON" : "LOST"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </NavLink>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">⚽</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No matches yet
            </h3>
          </div>
        )}
      </div>
    </div>
  );
}
