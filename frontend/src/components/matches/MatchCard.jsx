// components/matches/MatchCard.jsx
import React from "react";
import { MapPin, Clock, User, LockOpen, Lock } from "lucide-react";

const MatchCard = ({ match }) => {
  // Helper functions
  const getPitchImage = (pitchName) => {
    const defaultImages = [
      "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=60&fit=crop",
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=60&fit=crop",
    ];
    return defaultImages[Math.floor(Math.random() * defaultImages.length)];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "ongoing":
        return "bg-blue-100 text-blue-800";
      case "scheduled":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatMatchStatus = (status) => {
    switch (status) {
      case "ongoing":
        return "Ongoing";
      case "scheduled":
        return "Scheduled";
      case "completed":
        return "Finished";
      default:
        return status;
    }
  };

  const formatPrice = (pricePerHour, durationHours) => {
    if (pricePerHour && durationHours) {
      const totalPrice = parseFloat(pricePerHour) * durationHours;
      return `${totalPrice.toFixed(0)} MAD`;
    }
    return "N/A";
  };

  const formatPlayersCount = (playersCount, maxPlayers) => {
    return `${playersCount}/${maxPlayers}`;
  };

  return (
    <div className="bg-white rounded-xl p-6 hover:bg-gray-50 transition-colors cursor-pointer shadow-md border border-gray-200 h-fit">
      <div className="flex flex-col gap-4">
        {/* Pitch Info - Always at top */}
        <div className="flex items-center gap-3 w-full">
          <img
            src={getPitchImage(match.pitch)}
            alt={match.pitch}
            className="w-16 h-10 rounded object-cover flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex gap-2 text-xs text-gray-500 mb-1">
              Pitch:
              {match.visibility === "public" ? (
                <span className="text-xs text-green-500 font-medium">
                  <LockOpen className="w-4 h-4" />
                </span>
              ) : (
                <span className="text-xs text-red-500 font-medium">
                  <Lock className="w-4 h-4" />
                </span>
              )}{" "}
            </div>
            <div className="font-medium text-gray-900 truncate">
              {match.pitch}
            </div>
          </div>
        </div>

        {/* Grid for other info */}
        <div className="grid grid-cols-2 gap-4">
          {/* City */}
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">City</div>
            <div className="flex items-center justify-center gap-1">
              <MapPin size={14} className="text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-900 truncate">
                {match.city}
              </span>
            </div>
          </div>

          {/* Players */}
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Players</div>
            <div className="flex items-center justify-center gap-1">
              <User size={14} className="text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-900 font-medium">
                {formatPlayersCount(match.players_count, match.max_players)}
              </span>
            </div>
          </div>

          {/* Duration */}
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Duration</div>
            <div className="font-bold text-sm text-gray-900">
              {match.duration_hours}h
            </div>
          </div>

          {/* Host */}
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Host</div>
            <div className="text-sm text-orange-600 font-medium truncate">
              {match.host}
            </div>
          </div>

          {/* Status */}
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Status</div>
            <span
              className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                match.match_status
              )}`}
            >
              {formatMatchStatus(match.match_status)}
            </span>
          </div>

          {/* Time */}
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Time</div>
            <div className="flex items-center justify-center gap-1">
              <Clock size={14} className="text-gray-400 flex-shrink-0" />
              <span className="text-xs text-gray-900 truncate">
                {match.time_left}
              </span>
            </div>
          </div>
        </div>

        {/* Price - Full width at bottom */}
        <div className="text-center border-t pt-3">
          <div className="text-xs text-gray-500 mb-1">Price</div>
          <div className="font-bold text-lg text-green-600">
            {match.price_per_hour
              ? formatPrice(match.price_per_hour, match.duration_hours)
              : "N/A"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchCard;
