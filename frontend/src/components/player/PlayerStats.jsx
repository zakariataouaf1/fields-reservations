import {
  Trophy,
  Target,
  Zap,
  Clock,
  TrendingUp,
  Award,
  Star,
  Percent,
} from "lucide-react";

import { usePlayerProfile } from "../../context/PlayerProfileContext";
import { Spinner } from "../ui/spinner";

// Your existing StatCard component
const StatCard = ({ icon: Icon, label, value, color = "emerald" }) => (
  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center space-x-3">
      <div
        className={`p-2 rounded-lg ${
          color === "emerald"
            ? "bg-emerald-100"
            : color === "green"
            ? "bg-green-100"
            : color === "blue"
            ? "bg-blue-100"
            : color === "purple"
            ? "bg-purple-100"
            : color === "orange"
            ? "bg-orange-100"
            : color === "indigo"
            ? "bg-indigo-100"
            : "bg-gray-100"
        }`}
      >
        <Icon
          className={`w-5 h-5 ${
            color === "emerald"
              ? "text-emerald-600"
              : color === "green"
              ? "text-green-600"
              : color === "blue"
              ? "text-blue-600"
              : color === "purple"
              ? "text-purple-600"
              : color === "orange"
              ? "text-orange-600"
              : color === "indigo"
              ? "text-indigo-600"
              : "text-gray-600"
          }`}
        />
      </div>
      <div>
        <p className="text-sm text-gray-600">{label}</p>
        <p className="text-lg font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
);

// Your stats component
export default function PlayerStats() {
  const { profile, loading, error } = usePlayerProfile();

  // Handle loading and error states
  if (loading) {
    return (
      <div className="text-center text-gray-600 py-8">
        Loading stats ...
        <Spinner size="medium" className={"text-emerald-500"} />
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-600 py-8">Error: {error}</div>;
  }

  if (!profile || !profile.statistics) {
    return (
      <div className="text-center text-gray-600 py-8">
        No statistics data available
      </div>
    );
  }

  const stats = profile.statistics;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <StatCard
        icon={Trophy}
        label="Total Matches"
        value={stats.total_matches}
        color="emerald"
      />
      <StatCard
        icon={Target}
        label="Goals Scored"
        value={stats.goals_scored}
        color="green"
      />
      <StatCard icon={Zap} label="Assists" value={stats.assists} color="blue" />
      <StatCard
        icon={Clock}
        label="Minutes Played"
        value={`${stats.minutes_played}'`}
        color="orange"
      />
      <StatCard
        icon={Award}
        label="Matches Won"
        value={stats.total_wins}
        color="indigo"
      />
      <StatCard
        icon={Percent}
        label="Win Rate"
        value={`${stats.win_rate}%`}
        color="purple"
      />
      <StatCard
        icon={Star}
        label="Total MVPs"
        value={stats.total_mvps}
        color="yellow"
      />
    </div>
  );
}
