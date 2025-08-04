import React from "react";
import { usePlayerProfile } from "../../context/PlayerProfileContext";
import { Trophy } from "lucide-react";

export default function PlayerAchievements() {
  const { profile, loading, error } = usePlayerProfile();

  if (loading) {
    return (
      <div className="text-center text-gray-600 py-8">
        Loading achievements...
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-600 py-8">Error: {error}</div>;
  }

  if (!profile || !profile.achievements) {
    return (
      <div className="text-center text-gray-600 py-8">
        No achievements data available
      </div>
    );
  }

  const { achievements } = profile;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="mb-6">
        <h3 className="text-2xl font-semibold text-gray-900 mb-2 flex items-center">
          <Trophy className="w-6 h-6 mr-3 text-emerald-500" />
          All Career Achievements
        </h3>
        <p className="text-gray-600">
          Complete collection of awards and milestones
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`relative p-6 rounded-xl border-2 transition-all hover:shadow-lg ${
              achievement.achieved === 1
                ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50 hover:border-emerald-300"
                : "border-gray-200 bg-gray-50 hover:border-gray-300"
            }`}
          >
            {achievement.achieved === 1 && (
              <div className="absolute top-3 right-3">
                <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                  <svg
                    className="w-3 h-3 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            )}

            <div className="text-center">
              <div
                className={`inline-flex p-4 rounded-full mb-4 ${
                  achievement.achieved === 1
                    ? "bg-white shadow-sm"
                    : "bg-gray-100"
                }`}
              >
                <img
                  src={
                    "http://localhost:8000/storage/photos_achievements/" +
                      achievement.photo ||
                    "../../../public/default_achievement.png"
                  }
                  alt={achievement.name}
                  className={`w-10 h-10 ${
                    achievement.achieved === 1 ? "opacity-100" : "opacity-50"
                  }`}
                />
              </div>

              <h4
                className={`text-lg font-semibold mb-2 ${
                  achievement.achieved === 1 ? "text-gray-900" : "text-gray-500"
                }`}
              >
                {achievement.name}
              </h4>

              <p className="text-sm text-gray-600 mb-2">
                {achievement.description}
              </p>

              <p
                className={`text-sm ${
                  achievement.achieved === 1
                    ? "text-emerald-600 font-medium"
                    : "text-gray-400"
                }`}
              >
                {achievement.achieved === 1 ? "Achieved" : "Not Unlocked"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Achievement Summary */}
      <div className="mt-8 p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg border border-emerald-100">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900">
              Achievement Progress
            </h4>
            <p className="text-sm text-gray-600">
              {achievements.filter((a) => a.achieved === 1).length} of{" "}
              {achievements.length} achievements unlocked
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-emerald-600">
              {Math.round(
                (achievements.filter((a) => a.achieved === 1).length /
                  achievements.length) *
                  100
              )}
              %
            </div>
            <div className="text-xs text-gray-500">Complete</div>
          </div>
        </div>

        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-emerald-500 to-green-500 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${
                (achievements.filter((a) => a.achieved === 1).length /
                  achievements.length) *
                100
              }%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
