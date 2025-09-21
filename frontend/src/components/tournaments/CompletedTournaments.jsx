import React, { useState, useEffect } from "react";
import TournamentSidebar from "./TournamentsSideBar";
import TournamentCard from "./TournamentCard";
import { LoaderCircle } from "lucide-react";
import tournamentApi from "../../services/tournaments/tournamentApi";
import useTabNavigation from "./useTabNavigation";

const CompletedTournaments = () => {
  const [tournaments, setTournaments] = useState([]);
  const [cityFilter, setCityFilter] = useState("");
  const [selectedCities, setSelectedCities] = useState([]);
  const [filteredTournaments, setFilteredTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { activeTab, handleTabChange } = useTabNavigation();

  // Fetch completed tournaments
  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setLoading(true);
        const response = await tournamentApi.getFinishedTournaments();

        const tournamentsArray = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        setTournaments(tournamentsArray);
        setLoading(false);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to load completed tournaments"
        );
        console.error("API Error:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  // Filter tournaments by selected cities
  useEffect(() => {
    const filtered = tournaments.filter((tournament) => {
      if (!tournament.status) return false;
      if (selectedCities.length > 0) {
        return selectedCities.some((city) => city.name === tournament.city);
      }
      return true;
    });

    console.log("Filtered Tournaments:", filtered);
    setFilteredTournaments(filtered);
  }, [selectedCities, tournaments]);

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
          upcomingTournamentsCount={0}
          activeTournamentsCount={0}
          completedTournamentsCount={tournaments.length}
        />
      </div>

      <div className="flex-1 flex flex-col min-h-screen lg:ml-10 px-4 lg:px-0">
        <div className="hidden lg:block w-full py-3 px-4 font-semibold text-white flex items-center gap-2 rounded-lg bg-emerald-600">
          <h1 className="text-lg">Completed Tournaments</h1>
        </div>

        <div className="lg:hidden mb-4 mt-4">
          <TournamentSidebar
            cityFilter={cityFilter}
            onCityFilterChange={setCityFilter}
            selectedCities={selectedCities}
            onCityChange={setSelectedCities}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            upcomingTournamentsCount={0}
            activeTournamentsCount={0}
            completedTournamentsCount={tournaments.length}
          />
          <div className="lg:hidden w-full py-3 px-4 font-semibold text-white flex items-center gap-2 bg-emerald-600">
            <h1 className="text-lg">Completed Tournaments</h1>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center text-emerald-600 flex-1">
            <div className="flex flex-col items-center">
              <LoaderCircle className="h-10 w-10 animate-spin" />
              <span className="mt-2 text-lg">
                Loading completed tournaments...
              </span>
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
            No completed tournaments available at the moment.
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

export default CompletedTournaments;
