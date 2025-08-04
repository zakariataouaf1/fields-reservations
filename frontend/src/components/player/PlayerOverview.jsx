import { Award, Clock } from "lucide-react";
import React, { useEffect } from "react";
import { usePlayerProfile } from "../../context/PlayerProfileContext";
import { useParams, NavLink } from "react-router-dom";
import { Spinner } from "../ui/spinner";

export default function PlayerOverview({}) {
  const { profile, loading, error, fetchPlayerOverview } = usePlayerProfile();
  const { userName } = useParams();

  // Fetch player overview when the component mounts or username changes
  useEffect(() => {
    if (userName) {
      fetchPlayerOverview(userName);
    }
  }, [userName, fetchPlayerOverview]);

  // Handle loading and error states
  if (loading) {
    return (
      <div className="text-center text-gray-600 py-8">
        Loading ...
        <Spinner size="medium" className={"text-emerald-500"} />
      </div>
    );
  }
  if (error) {
    return <div className="text-center text-red-600">Error: {error}</div>;
  }

  if (!profile) {
    return (
      <div className="text-center text-gray-600">No profile data available</div>
    );
  }

  const { user_info, matches, achievements } = profile;

  // Filter only achieved achievements
  const achievedAchievements =
    achievements
      ?.filter((achievement) => achievement.achieved === 1)
      .slice(0, 4) || [];

  // Get only first 3 matches
  const recentMatches = matches?.slice(0, 3) || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Achievements */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Award className="w-5 h-5 mr-2 text-emerald-500" />
          Career Achievements
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {achievedAchievements.length > 0 ? (
            achievedAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className="p-4 rounded-lg border-2 border-emerald-200 bg-emerald-50"
              >
                <img
                  src={
                    "http://localhost:8000/storage/photos_achievements/" +
                      achievement.photo ||
                    "../../../public/default_achievement.png"
                  }
                  alt={achievement.name}
                  className="w-8 h-8 mb-2 object-contain"
                />
                <p className="text-sm font-medium text-gray-900">
                  {achievement.name}
                </p>
                <p className="text-xs text-gray-600">
                  {achievement.description}
                </p>
              </div>
            ))
          ) : (
            <p className="text-gray-600 col-span-2">
              No achievements unlocked yet
            </p>
          )}
        </div>
      </div>

      {/* Recent Matches */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-emerald-500" />
          Recent Matches
        </h3>
        <div className="space-y-3">
          {recentMatches.length > 0 ? (
            recentMatches.map((match, index) => (
              <NavLink
                key={match.match_id}
                to={`/matches/${match.match_code}`}
                className="block hover:transform"
              >
                <div
                  className={`p-4 bg-gray-50 rounded-lg border-l-4 hover:bg-gray-100 cursor-pointer ${
                    match.user_won ? "border-green-400" : "border-red-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-lg font-semibold text-gray-900">
                      {match.pitch_name}
                    </p>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        match.user_won
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {match.user_won ? "Won" : "Lost"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      {new Date(match.match_date).toLocaleDateString()}
                    </span>
                    <div className="text-sm text-gray-600">
                      Goals: {match.goals} | Assists: {match.assists}
                    </div>
                  </div>
                </div>
              </NavLink>
            ))
          ) : (
            <p className="text-gray-600 ">No matches played</p>
          )}
        </div>
      </div>
    </div>
  );
}
