import React, { useState, useEffect } from "react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import { User, Eye, EyeOff, Info, Search } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function CompletedMatches() {
  const { completedMatches, loading, error } = useOwnerDashboard();
  const [filteredMatches, setFilteredMatches] = useState([]);
  const [displayedMatches, setDisplayedMatches] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const MATCHES_PER_PAGE = 10;

  // Filter matches based on search term
  useEffect(() => {
    if (!completedMatches) return;

    if (searchTerm.trim() === "") {
      setFilteredMatches(completedMatches);
    } else {
      const filtered = completedMatches.filter(
        (match) =>
          match.match_code.toString().includes(searchTerm) ||
          match.id.toString().includes(searchTerm)
      );
      setFilteredMatches(filtered);
    }
    setCurrentPage(1);
  }, [completedMatches, searchTerm]);

  // Update displayed matches when filtered matches or page changes
  useEffect(() => {
    const startIndex = 0;
    const endIndex = currentPage * MATCHES_PER_PAGE;
    setDisplayedMatches(filteredMatches.slice(startIndex, endIndex));
  }, [filteredMatches, currentPage]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 1000
      ) {
        if (displayedMatches.length < filteredMatches.length) {
          setCurrentPage((prev) => prev + 1);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [displayedMatches.length, filteredMatches.length]);

  // Helper functions
  const getPitchImage = (photo) => {
    if (photo) {
      return `http://localhost:8000/storage/pitches/images/${photo}`;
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading completed matches...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mx-6 mt-8">
        <div className="flex items-center">
          <div className="w-5 h-5 text-red-500 mr-3">⚠</div>
          <h3 className="text-red-800 font-medium">
            Error Loading Completed Matches
          </h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Completed Matches
        </h1>
        <p className="text-gray-600">View your past completed matches</p>
      </div>

      {/* Search Filter */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by Match ID or Match Code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>
        {searchTerm && (
          <p className="text-sm text-gray-600 mt-2">
            Found {filteredMatches.length} match(es) for "{searchTerm}"
          </p>
        )}
      </div>

      {/* No matches state */}
      {filteredMatches.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-500 text-2xl">⚽</span>
            </div>
            <h3 className="text-gray-800 font-medium mb-2">
              {searchTerm ? "No matches found" : "No Completed Matches"}
            </h3>
            <p className="text-gray-600">
              {searchTerm
                ? "Try adjusting your search terms."
                : "You don't have any completed matches yet."}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Matches Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedMatches.map((match) => (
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
                        completed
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
                      <span className="font-medium">
                        {match.duration_hours}h
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs border-t pt-1">
                      <span className="text-gray-600">Total Price:</span>
                      <span className="font-bold text-emerald-600 text-sm">
                        {formatPrice(match.total_price)}
                      </span>
                    </div>
                  </div>

                  {/* Details Button */}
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

          {/* Loading more indicator */}
          {displayedMatches.length < filteredMatches.length && (
            <div className="flex items-center justify-center mt-8 py-4">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-gray-600 text-sm">
                  Loading more matches...
                </span>
              </div>
            </div>
          )}

          {/* Results summary */}
          <div className="text-center text-gray-500 text-sm mt-6">
            Showing {displayedMatches.length} of {filteredMatches.length}{" "}
            matches
          </div>
        </>
      )}
    </div>
  );
}
