import React, { useState, useEffect } from "react";
import TournamentSidebar from "./TournamentsSideBar";
import TournamentCard from "./TournamentCard";
import { LoaderCircle } from "lucide-react";
import tournamentApi from "../../services/tournaments/tournamentApi";
import useTabNavigation from "./useTabNavigation";

const UpcomingTournaments = () => {
  const [tournaments, setTournaments] = useState([]);
  const [cityFilter, setCityFilter] = useState("");
  const [selectedCities, setSelectedCities] = useState([]);
  const [filteredTournaments, setFilteredTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { activeTab, handleTabChange } = useTabNavigation();

  // Fetch tournaments based on activeTab
  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        let response;
        if (activeTab === "upcoming") {
          response = await tournamentApi.getUpcomingTournaments();
        } else if (activeTab === "active") {
          response = await tournamentApi.getActiveTournaments();
        } else if (activeTab === "completed") {
          response = await tournamentApi.getFinishedTournaments();
        }

        console.log(`${activeTab} Tournaments Response:`, response.data);

        // Ensure data is an array
        const tournamentsArray = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        console.log(`${activeTab} Tournaments array:`, tournamentsArray);

        setTournaments(tournamentsArray);
        setLoading(false);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            `Failed to load ${activeTab} tournaments`
        );
        console.error("API Error:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    fetchTournaments();
  }, [activeTab]);

  // Filter tournaments by selected cities
  useEffect(() => {
    let filtered = tournaments.filter((tournament) => {
      // Ensure tournament has status
      if (!tournament.status) return false;

      // Filter by selected cities
      if (selectedCities.length > 0) {
        return selectedCities.some((city) => city.name === tournament.city);
      }

      return true;
    });

    console.log("Filtered Tournaments:", filtered);
    setFilteredTournaments(filtered);
  }, [selectedCities, tournaments]);

  // Count tournaments by status (for sidebar)
  const upcomingCount = activeTab === "upcoming" ? tournaments.length : 0;
  const activeCount = activeTab === "active" ? tournaments.length : 0;
  const completedCount = activeTab === "completed" ? tournaments.length : 0;

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      <div className="hidden lg:block">
        <TournamentSidebar
          cityFilter={cityFilter}
          onCityFilterChange={setCityFilter}
          selectedCities={selectedCities}
          onCityChange={setSelectedCities}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          upcomingTournamentsCount={upcomingCount}
          activeTournamentsCount={activeCount}
          completedTournamentsCount={completedCount}
        />
      </div>

      <div className="flex-1 flex flex-col min-h-screen lg:ml-10 px-4 lg:px-0">
        <div className="hidden lg:block w-full py-3 px-4 font-semibold text-white flex items-center gap-2 rounded-lg bg-emerald-600">
          <h1 className="text-lg">Tournaments</h1>
        </div>

        <div className="lg:hidden mb-4 mt-4">
          <TournamentSidebar
            cityFilter={cityFilter}
            onCityFilterChange={setCityFilter}
            selectedCities={selectedCities}
            onCityChange={setSelectedCities}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            upcomingTournamentsCount={upcomingCount}
            activeTournamentsCount={activeCount}
            completedTournamentsCount={completedCount}
          />
          <div className="lg:hidden w-full py-3 px-4 font-semibold text-white flex items-center gap-2 bg-emerald-600">
            <h1 className="text-lg">Tournaments</h1>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center text-emerald-600 flex-1">
            <div className="flex flex-col items-center">
              <LoaderCircle className="h-10 w-10 animate-spin" />
              <span className="mt-2 text-lg">Loading tournaments...</span>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-1 items-center justify-center text-gray-500 text-lg">
            <div className="text-center">
              <div className="text-red-600 mb-4">Error: {error}</div>
              <button
                onClick={() => window.location.reload()}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700"
              >
                Retry
              </button>
            </div>
          </div>
        ) : filteredTournaments.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-gray-500 text-lg">
            No tournaments available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-4 mt-4">
            {filteredTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UpcomingTournaments;
