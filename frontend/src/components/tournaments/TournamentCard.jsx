import React from "react";
import { Link } from "react-router-dom";

const TournamentCard = ({ tournament }) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
      case "active":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "upcoming":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "completed":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getFilledStatusColor = (isFilled) => {
    return isFilled
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : "bg-yellow-100 text-yellow-700 border-yellow-200";
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  return (
    <div className="bg-white border border-emerald-100 rounded-xl shadow-sm hover:shadow-lg hover:border-emerald-200 transition-all duration-300 overflow-hidden">
      {/* Tournament Image */}
      <div className="relative h-40 w-full">
        <img
          src={`http://localhost:8000/storage/${
            tournament.image || "default.jpg"
          }`}
          alt={tournament.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

        {/* Status and Filled Badges - Top Left */}
        <div className="absolute top-3 left-3 space-y-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
              tournament.status
            )} backdrop-blur-sm`}
          >
            {formatStatus(tournament.status)}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5">
        {/* Tournament Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {tournament.name}
          </h3>
          <p className="text-sm text-gray-500">
            {tournament.city} • Tournament #{tournament.id}
          </p>
        </div>

        {/* Tournament Details */}
        <div className="space-y-3 mb-5">
          <div className="flex items-center justify-between py-2 px-3 bg-emerald-50 rounded-lg">
            <span className="text-sm font-medium text-emerald-700">Teams:</span>
            <span className="text-sm font-bold text-emerald-900">
              {tournament.total_joined_teams}/{tournament.max_teams}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-600">
              Prize pool:
            </span>
            <span className="text-sm font-bold text-gray-900">
              {tournament.entry_fee || 2000} MAD
            </span>
          </div>
          <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
            <span className="text-sm font-medium text-gray-600">
              Start Date:
            </span>
            <span className="text-sm font-bold text-gray-900">
              {tournament.start_date}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <Link
          to={`/tournaments/${tournament.id}`}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors duration-200 text-center block shadow-sm hover:shadow-md"
        >
          View Tournament
        </Link>
      </div>
    </div>
  );
};

export default TournamentCard;
