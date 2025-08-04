import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  MapPin,
  Clock,
  User,
  Calendar,
} from "lucide-react";
import MatchApi from "../../services/matches/matchApi";

export default function ListMatches() {
  const [activeTab, setActiveTab] = useState("new");
  const [selectedCities, setSelectedCities] = useState(["all"]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [openMatches, setOpenMatches] = useState([]);
  const [finishedMatches, setFinishedMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMatches() {
      try {
        const response = await MatchApi.getAllMatches();
        console.log(response.data);

        setOpenMatches(response.data.openMatches);
        setFinishedMatches(response.data.finishedMatches);
      } catch (error) {
        console.error("Error fetching matches:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchMatches();

    const interval = setInterval(() => {
      fetchMatches(); // fetch every 10 seconds
    }, 10000);

    return () => clearInterval(interval); // cleanup
  }, []);

  // Helper function to get default pitch image
  const getPitchImage = (pitchName) => {
    // You can customize this based on pitch name or add actual image URLs from your backend
    const defaultImages = [
      "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=100&h=60&fit=crop",
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=100&h=60&fit=crop",
    ];
    return defaultImages[Math.floor(Math.random() * defaultImages.length)];
  };

  // Helper function to format match status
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

  // Helper function to get status color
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

  // Helper function to format price
  const formatPrice = (pricePerHour, durationHours) => {
    console.log(pricePerHour, durationHours);
    if (pricePerHour && durationHours) {
      const totalPrice = parseFloat(pricePerHour) * durationHours;
      return `${totalPrice.toFixed(0)} MAD`;
    }
    return "N/A";
  };

  // Helper function to format players count
  const formatPlayersCount = (playersCount, maxPlayers) => {
    return `${playersCount}/${maxPlayers}`;
  };

  // Get unique cities from both arrays for filter
  const getAllCities = () => {
    const cities = new Set();
    [...openMatches, ...finishedMatches].forEach((match) => {
      cities.add(match.city);
    });
    return Array.from(cities).sort();
  };

  // Dynamic cities array based on available data
  const cities = [
    { name: "All Cities", code: "all", flag: "🇲🇦" },
    ...getAllCities().map((city) => ({
      name: city,
      code: city.toLowerCase().replace(/\s+/g, "-"),
      flag: getCityFlag(city),
    })),
  ];

  // Helper function to get city flag
  function getCityFlag(city) {
    const flagMap = {
      Casablanca: "🏙️",
      Rabat: "🏛️",
      Fès: "🕌",
      Fes: "🕌",
      "Al-Hoceima": "🏖️",
      "Al Hoceima": "🏖️",
    };
    return flagMap[city] || "🏙️";
  }

  // Get current matches based on active tab
  const currentMatches = activeTab === "new" ? openMatches : finishedMatches;

  // Filter matches based on selected cities
  const filteredMatches = selectedCities.includes("all")
    ? currentMatches
    : currentMatches.filter((match) =>
        selectedCities.includes(match.city.toLowerCase().replace(/\s+/g, "-"))
      );

  const handleCityChange = (cityCode, checked) => {
    if (cityCode === "all") {
      if (checked) {
        setSelectedCities(["all"]);
      } else {
        setSelectedCities([]);
      }
    } else {
      if (checked) {
        const newSelected = selectedCities.filter((c) => c !== "all");
        setSelectedCities([...newSelected, cityCode]);
      } else {
        setSelectedCities(selectedCities.filter((c) => c !== cityCode));
      }
    }
  };

  const getSelectedCityText = () => {
    if (selectedCities.includes("all") || selectedCities.length === 0) {
      return "All Cities";
    }
    if (selectedCities.length === 1) {
      const city = cities.find((c) => c.code === selectedCities[0]);
      return city ? city.name : "Select Cities";
    }
    return `${selectedCities.length} cities selected`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 ">
        <div className="flex">
          {/* Sidebar - Always visible */}
          <div className="w-80 bg-white border-r border-gray-200 p-4 shadow-sm">
            {/* Play Button */}
            <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-lg font-semibold mb-6 flex items-center justify-center gap-2">
              BOOK PITCH
            </button>

            {/* Match Status Tabs */}
            <div className="space-y-2 mb-8">
              <button
                onClick={() => setActiveTab("new")}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-left ${
                  activeTab === "new"
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                <span>New</span>
                <span className="text-sm">0</span>
              </button>

              <button
                onClick={() => setActiveTab("finished")}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-left ${
                  activeTab === "finished"
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                <span>Finished</span>
                <span className="text-sm">0</span>
              </button>
            </div>

            {/* Filters */}
            <div className="mb-6">
              <h3 className="text-gray-600 font-medium mb-3">Filters</h3>
            </div>

            {/* Cities Dropdown */}
            <div className="relative">
              <label className="text-orange-600 font-medium mb-3 block">
                Cities
              </label>
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full flex items-center justify-between px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-left"
                >
                  <span className="flex items-center gap-2">
                    <MapPin size={16} className="text-gray-500" />
                    All Cities
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-gray-500 transition-transform duration-200 ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                    <div className="p-2">
                      <div className="text-sm font-medium text-gray-900 px-2 py-1 mb-2">
                        Select Cities
                      </div>
                      <div className="border-t border-gray-200 pt-2">
                        <label className="flex items-center gap-3 px-2 py-2 hover:bg-gray-50 rounded-md cursor-pointer">
                          <input
                            type="checkbox"
                            checked={true}
                            className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
                          />
                          <span className="text-sm text-gray-900">
                            All Cities
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content - Loading only here */}
          <div className="flex-1 p-6 bg-gray-50">
            <h1 className="text-2xl font-bold mb-6 text-gray-900">Matches</h1>

            {/* Loading state for matches only */}
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading matches...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 p-4 shadow-sm">
          {/* Play Button */}
          <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-lg font-semibold mb-6 flex items-center justify-center gap-2">
            BOOK PITCH
          </button>

          {/* Match Status Tabs */}
          <div className="space-y-2 mb-8">
            <button
              onClick={() => setActiveTab("new")}
              className={`w-full flex items-center justify-between p-3 rounded-lg text-left ${
                activeTab === "new"
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <span>New</span>
              <span className="text-sm">{openMatches.length}</span>
            </button>

            <button
              onClick={() => setActiveTab("finished")}
              className={`w-full flex items-center justify-between p-3 rounded-lg text-left ${
                activeTab === "finished"
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <span>Finished</span>
              <span className="text-sm">{finishedMatches.length}</span>
            </button>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <h3 className="text-gray-600 font-medium mb-3">Filters</h3>
          </div>

          {/* Cities Dropdown */}
          <div className="relative">
            <label className="text-orange-600 font-medium mb-3 block">
              Cities
            </label>
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-left"
              >
                <span className="flex items-center gap-2">
                  <MapPin size={16} className="text-gray-500" />
                  {getSelectedCityText()}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-gray-500 transition-transform duration-200 ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                  <div className="p-2">
                    <div className="text-sm font-medium text-gray-900 px-2 py-1 mb-2">
                      Select Cities
                    </div>
                    <div className="border-t border-gray-200 pt-2">
                      {cities.map((city) => (
                        <label
                          key={city.code}
                          className="flex items-center gap-3 px-2 py-2 hover:bg-gray-50 rounded-md cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedCities.includes(city.code)}
                            onChange={(e) =>
                              handleCityChange(city.code, e.target.checked)
                            }
                            className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
                          />
                          <span className="text-sm text-gray-900">
                            {city.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 bg-gray-50">
          <h1 className="text-2xl font-bold mb-6 text-gray-900">Matches</h1>

          {/* Match List */}
          <div className="space-y-4">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="bg-white rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer shadow-sm border border-gray-200"
              >
                <div className="grid grid-cols-9 gap-4 items-center">
                  {/* Pitch Info - Fixed Width */}
                  <div className="col-span-2 flex items-center gap-3">
                    <img
                      src={getPitchImage(match.pitch)}
                      alt={match.pitch}
                      className="w-16 h-10 rounded object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs text-gray-500 mb-1">
                        Pitch :{" "}
                        {match.visibility == "public" ? (
                          <span className="text-xs text-green-500 mb-1 font-medium">
                            (Public)
                          </span>
                        ) : (
                          <span className="text-xs text-red-500 mb-1 font-medium">
                            (Private)
                          </span>
                        )}
                      </div>
                      <div className="font-medium text-gray-900 truncate">
                        {match.pitch}
                      </div>
                    </div>
                  </div>

                  {/* City - Fixed Width */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">City</div>
                    <div className="flex items-center justify-center gap-1">
                      <MapPin
                        size={14}
                        className="text-gray-400 flex-shrink-0"
                      />
                      <span className="text-sm text-gray-900 truncate">
                        {match.city}
                      </span>
                    </div>
                  </div>

                  {/* Players - Fixed Width */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">Players</div>
                    <div className="flex items-center justify-center gap-1">
                      <User size={14} className="text-gray-400 flex-shrink-0" />
                      <span className="text-sm text-gray-900 font-medium">
                        {formatPlayersCount(
                          match.players_count,
                          match.max_players
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Score - Fixed Width */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">Duration</div>
                    <div className="font-bold text-sm text-gray-900">
                      {match.duration_hours}h
                    </div>
                  </div>

                  {/* Host - Fixed Width */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">Host</div>
                    <div className="text-sm text-orange-600 font-medium truncate">
                      {match.host}
                    </div>
                  </div>

                  {/* Status - Fixed Width */}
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

                  {/* Time - Fixed Width */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">Time</div>
                    <div className="flex items-center justify-center gap-1">
                      <Clock
                        size={14}
                        className="text-gray-400 flex-shrink-0"
                      />
                      <span className="text-xs text-gray-900 truncate">
                        {match.time_left}
                      </span>
                    </div>
                  </div>

                  {/* Price - Fixed Width */}
                  <div className="text-center">
                    <div className="text-xs text-gray-500 mb-1">Price</div>
                    <div className="font-bold text-sm text-green-600">
                      {match.price_per_hour
                        ? formatPrice(
                            match.price_per_hour,
                            match.duration_hours
                          )
                        : "N/A"}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredMatches.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-600 text-lg">No matches found</div>
              <div className="text-gray-500 text-sm mt-2">
                Try adjusting your filters or check back later
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
