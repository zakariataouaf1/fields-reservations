import React from "react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import {
  MapPin,
  Clock,
  User,
  Eye,
  EyeOff,
  Calendar,
  RefreshCw,
  Info,
} from "lucide-react";
import { NavLink } from "react-router-dom";

export default function UpcomingMatches() {
  const { upcomingMatches, loading, error } = useOwnerDashboard();

  // Helper functions
  const getPitchImage = (photo) => {
    if (photo) {
      return `http://localhost:8000/storage/pitches/images/${photo}`; // Assuming photos are served from public directory
    }
    return "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop";
  };

  const formatPrice = (totalPrice) => {
    if (totalPrice && parseFloat(totalPrice) > 0) {
      return `${parseFloat(totalPrice).toFixed(0)} MAD`;
    }
    return "Free";
  };

  const formatTime = (timeString) => {
    if (!timeString || timeString === "00:00:00") return "Time TBD";
    const [hours, minutes] = timeString.split(":");
    const hour24 = parseInt(hours);
    const hour12 = hour24 % 12 || 12;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const handleRefund = (matchId) => {
    // Add refund logic here
    console.log(`Refund requested for match ${matchId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading matches...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mx-6 mt-8">
        <div className="flex items-center">
          <div className="w-5 h-5 text-red-500 mr-3">⚠</div>
          <h3 className="text-red-800 font-medium">Error Loading Matches</h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  if (!upcomingMatches || upcomingMatches.length === 0) {
    return (
      <div className="px-6 py-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Upcoming Matches
          </h1>
          <p className="text-gray-600">View and track your scheduled matches</p>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-500 text-2xl">⚽</span>
            </div>
            <h3 className="text-gray-800 font-medium mb-2">
              No Upcoming Matches
            </h3>
            <p className="text-gray-600">
              You don't have any matches scheduled yet.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Upcoming Matches
        </h1>
        <p className="text-gray-600">View and track your scheduled matches</p>
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {upcomingMatches.map((match) => (
          <div
            key={match.id}
            className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200"
          >
            {/* Image */}
            <div className="h-32 bg-gray-100 overflow-hidden">
              <img
                src={getPitchImage(match.photo)}
                alt={match.pitch_name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="p-3">
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-0.5">
                    {match.pitch_name}
                  </h3>
                  <div className="flex items-center text-gray-600 text-xs">
                    <User className="w-3 h-3 mr-1" />
                    <span>@{match.host_username}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full text-xs font-medium">
                    {match.match_status}
                  </span>
                  {match.visibility === "public" ? (
                    <Eye className="w-3 h-3 text-gray-400" />
                  ) : (
                    <EyeOff className="w-3 h-3 text-gray-400" />
                  )}
                </div>
              </div>

              {/* Match Details */}
              <div className="space-y-1 mb-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Code:</span>
                  <span className="font-mono font-semibold">
                    #{match.match_code}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">
                    {formatDate(match.match_date)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Time:</span>
                  <span className="font-medium">
                    {formatTime(match.start_time)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{match.duration_hours}h</span>
                </div>

                <div className="flex items-center justify-between text-xs border-t pt-1">
                  <span className="text-gray-600">Total Price:</span>
                  <span className="font-bold text-emerald-600 text-sm">
                    {formatPrice(match.total_price)}
                  </span>
                </div>
              </div>

              {/* Refund Button */}
              <button
                onClick={() => handleRefund(match.id)}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-1.5 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-1.5 text-sm"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refund</span>
              </button>
              <NavLink
                to={`/matches/${match.match_code}`}
                className="cursor-pointer mt-2 w-full bg-emerald-100 hover:bg-emerald-300 text-gray-700 font-medium py-1.5 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-1.5 text-sm"
              >
                <Info className="w-3 h-3" />
                <span>Details</span>
              </NavLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
