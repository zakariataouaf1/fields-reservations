import React from "react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import { Settings, MapPin, DollarSign } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function OwnerPitches() {
  const { getOwnerPitches, loading, error } = useOwnerDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading pitches...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mx-6 mt-8">
        <div className="flex items-center">
          <div className="w-5 h-5 text-red-500 mr-3">⚠</div>
          <h3 className="text-red-800 font-medium">Error Loading Pitches</h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  const pitches = getOwnerPitches();

  if (!pitches || pitches.length === 0) {
    return (
      <div className="px-6 py-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Pitches
          </h1>
          <p className="text-gray-600">
            Manage and monitor your football pitches
          </p>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-500 text-2xl">⚽</span>
            </div>
            <h3 className="text-gray-800 font-medium mb-2">No Pitches Found</h3>
            <p className="text-gray-600">You haven't added any pitches yet.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Pitches</h1>
        <p className="text-gray-600">
          Manage and monitor your football pitches
        </p>
      </div>

      {/* Pitches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pitches.map((pitch) => (
          <div
            key={pitch.id}
            className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200"
          >
            {/* Pitch Image */}
            <div className="h-48 bg-gray-100 overflow-hidden">
              {pitch.photo ? (
                <img
                  src={pitch.photo}
                  alt={pitch.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-200 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-emerald-600 text-2xl">⚽</span>
                    </div>
                    <p className="text-emerald-600 font-medium">No Image</p>
                  </div>
                </div>
              )}
            </div>

            {/* Pitch Info */}
            <div className="p-6">
              {/* Name and Status */}
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-xl font-bold text-gray-900 flex-1">
                  {pitch.name}
                </h3>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    pitch.is_active
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {pitch.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Address */}
              <div className="flex items-center text-gray-600 mb-3">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="text-sm">{pitch.address}</span>
              </div>

              {/* Price */}
              <div className="flex items-center text-emerald-600 mb-4">
                <DollarSign className="w-4 h-4 mr-1" />
                <span className="font-semibold">
                  {pitch.price_per_hour} MAD/hour
                </span>
              </div>

              {/* Format Badge */}
              {pitch.format && (
                <div className="mb-4">
                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                    {pitch.format}
                  </span>
                </div>
              )}

              {/* Manage Button */}
              <NavLink
                to={`/owner-dashboard/my-pitches/${pitch.id}`}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Manage Pitch</span>
              </NavLink>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
