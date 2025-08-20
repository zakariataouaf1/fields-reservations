import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";

const TournamentsPage = () => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Default tournament images
  const defaultImages = [
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0c?w=400&h=200&fit=crop",
    "https://images.unsplash.com/photo-1553778263-73a83bab9b0c?w=400&h=200&fit=crop",
  ];

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        const response = await ownerDashboardApi.getAllTournaments();
        console.log("Full API Response:", response); // Debug full response

        // Handle the nested data structure
        const tournamentsArray = response.data?.data || response.data || [];
        console.log("Tournaments array:", tournamentsArray); // Debug array

        const tournamentsData = tournamentsArray.map((tournament, index) => ({
          ...tournament,
          image: defaultImages[index % defaultImages.length], // Assign rotating images
        }));
        setTournaments(tournamentsData);
        console.log("Tournaments with images:", tournamentsData);
        setLoading(false);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load tournaments");
        console.error("API Error:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
        return "bg-emerald-100 text-emerald-700";
      case "upcoming":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading tournaments...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-600 mb-4">Error: {error}</div>
            <button
              onClick={() => window.location.reload()}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tournaments</h1>
          <p className="text-gray-600">Manage and view all your tournaments</p>
        </div>

        {/* Tournaments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <div
              key={tournament.id}
              className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
            >
              {/* Tournament Image */}
              <div className="h-40 w-full">
                <img
                  src={tournament.image}
                  alt={tournament.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Card Content */}
              <div className="p-4">
                {/* Tournament Header */}
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {tournament.name}
                  </h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      tournament.status
                    )}`}
                  >
                    {formatStatus(tournament.status)}
                  </span>
                </div>

                {/* Tournament Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">ID:</span>
                    <span className="text-sm font-medium text-gray-900">
                      #{tournament.id}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Max Teams:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {tournament.max_teams}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Group Stage:</span>
                    <span
                      className={`text-sm font-medium ${
                        tournament.has_group_stage
                          ? "text-emerald-600"
                          : "text-gray-500"
                      }`}
                    >
                      {tournament.has_group_stage ? "Yes" : "No"}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <Link
                  to={`/owner-dashboard/tournaments/${tournament.id}`}
                  className="w-full bg-emerald-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors duration-200 text-center block"
                >
                  View Tournament
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State (if no tournaments) */}
        {tournaments.length === 0 && !loading && !error && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tournaments found
            </h3>
            <p className="text-gray-600">
              Create your first tournament to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentsPage;
