import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Trash2, Clock, CheckCircle } from "lucide-react";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";

const TournamentsPage = () => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        const response = await ownerDashboardApi.getAllTournaments();
        console.log("Full API Response:", response);

        const tournamentsArray = response.data?.data || response.data || [];
        console.log("Tournaments array:", tournamentsArray);

        setTournaments(tournamentsArray);
        console.log("Tournaments:", tournamentsArray);
        setLoading(false);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load tournaments");
        console.error("API Error:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  const handleDeleteTournament = async (tournamentId) => {
    if (!window.confirm("Are you sure you want to delete this tournament?")) {
      return;
    }

    try {
      setDeletingId(tournamentId);
      // Add your delete API call here
      // await ownerDashboardApi.deleteTournament(tournamentId);

      // For now, just remove from local state
      setTournaments(tournaments.filter((t) => t.id !== tournamentId));
      console.log(`Tournament ${tournamentId} deleted successfully`);
    } catch (error) {
      console.error("Failed to delete tournament:", error);
      alert("Failed to delete tournament. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "upcoming":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "completed":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const getFilledStatus = (isFilled) => {
    if (isFilled) {
      return {
        text: "Ready to Start",
        color: "bg-emerald-100 text-emerald-700 border-emerald-200",
        icon: <CheckCircle className="w-4 h-4" />,
      };
    } else {
      return {
        text: "Pending Teams & Players",
        color: "bg-orange-100 text-orange-700 border-orange-200",
        icon: <Clock className="w-4 h-4" />,
      };
    }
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
        <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 rounded-xl p-6 mb-6">
          <h1 className="text-3xl font-bold text-emerald-900 mb-2">
            Tournaments
          </h1>
          <p className="text-emerald-700">
            Manage and view all your tournaments
          </p>
        </div>

        {/* Tournaments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => {
            const filledStatus = getFilledStatus(tournament.is_filled);

            return (
              <div
                key={tournament.id}
                className="bg-white border border-emerald-100 rounded-xl shadow-sm hover:shadow-lg hover:border-emerald-200 transition-all duration-300 overflow-hidden group"
              >
                {/* Tournament Image with Delete Button */}
                <div className="relative h-40 w-full">
                  {tournament?.image ? (
                    <img
                      src={`http://localhost:8000/storage/${tournament.image}`}
                      alt={tournament.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                      <div className="text-white text-4xl font-bold opacity-20">
                        {tournament.name?.charAt(0) || "T"}
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

                  {/* Delete Button - Top Right */}
                  <button
                    onClick={() => handleDeleteTournament(tournament.id)}
                    disabled={deletingId === tournament.id}
                    className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg disabled:opacity-50"
                    title="Delete Tournament"
                  >
                    {deletingId === tournament.id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>

                  {/* Status Badge - Top Left */}
                  <div className="absolute top-3 left-3">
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
                      Tournament #{tournament.id}
                    </p>
                  </div>

                  {/* Tournament Status - Is Filled */}
                  <div className="mb-4">
                    <div
                      className={`flex items-center space-x-2 py-2 px-3 rounded-lg border ${filledStatus.color}`}
                    >
                      {filledStatus.icon}
                      <span className="text-sm font-medium">
                        {filledStatus.text}
                      </span>
                    </div>
                  </div>

                  {/* Tournament Details */}
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center justify-between py-2 px-3 bg-emerald-50 rounded-lg">
                      <span className="text-sm font-medium text-emerald-700">
                        Max Teams:
                      </span>
                      <span className="text-sm font-bold text-emerald-900">
                        {tournament.max_teams}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                      <span className="text-sm font-medium text-gray-600">
                        Group Stage:
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          tournament.has_group_stage
                            ? "text-emerald-600"
                            : "text-gray-500"
                        }`}
                      >
                        {tournament.has_group_stage ? "✓ Yes" : "✗ No"}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    {/* View Tournament Button */}
                    <Link
                      to={`/owner-dashboard/tournaments/${tournament.id}`}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors duration-200 text-center block shadow-sm hover:shadow-md"
                    >
                      View Tournament
                    </Link>

                    {/* Add Teams Button */}
                    <Link
                      to={`/owner-dashboard/tournaments/${tournament.id}/add-teams`}
                      className="w-full bg-white hover:bg-emerald-50 text-emerald-600 border border-emerald-200 hover:border-emerald-300 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200 text-center block flex items-center justify-center space-x-2 shadow-sm"
                    >
                      <Users className="w-4 h-4" />
                      <span>Manage Teams</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {tournaments.length === 0 && !loading && !error && (
          <div className="text-center py-12">
            <div className="bg-emerald-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-12 h-12 text-emerald-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No tournaments found
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first tournament to get started
            </p>
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200">
              Create Tournament
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TournamentsPage;
