import React, { useContext, useState } from "react";
import MatchesSidebar from "../../components/matches/MatchesSidebar";
import MatchCard from "./MatchCard";
import { LoaderCircle } from "lucide-react";
import { MatchesContext } from "../../context/MatchesContext";
import useTabNavigation from "./useTabNavigation";

const Matches = () => {
  const { openMatches, openMatchesCount, finishedMatchesCount, loadingOpen } =
    useContext(MatchesContext);
  const [cityFilter, setCityFilter] = useState("");
  const [selectedCities, setSelectedCities] = useState([]);
  const { activeTab, handleTabChange } = useTabNavigation();

  const filteredMatches = React.useMemo(() => {
    if (selectedCities.length > 0) {
      return openMatches.filter((match) =>
        selectedCities.some((city) => city.name === match.city)
      );
    }
    if (cityFilter.trim()) {
      return openMatches.filter((match) =>
        match.city?.toLowerCase().includes(cityFilter.toLowerCase())
      );
    }
    return openMatches;
  }, [openMatches, cityFilter, selectedCities]);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      <div className="hidden lg:block">
        <MatchesSidebar
          cityFilter={cityFilter}
          onCityFilterChange={setCityFilter}
          selectedCities={selectedCities}
          onCityChange={setSelectedCities}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          openMatchesCount={openMatchesCount}
          finishedMatchesCount={finishedMatchesCount}
          loadingOpen={loadingOpen}
        />
      </div>

      <div className="flex-1 flex flex-col min-h-screen lg:ml-10 px-4 lg:px-0">
        <div className="hidden lg:block w-full py-3 px-4 font-semibold text-white flex items-center gap-2 rounded-lg bg-emerald-600">
          <h1 className="text-lg">Matches</h1>
        </div>

        <div className="lg:hidden mb-4 mt-4">
          <MatchesSidebar
            cityFilter={cityFilter}
            onCityFilterChange={setCityFilter}
            selectedCities={selectedCities}
            onCityChange={setSelectedCities}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            openMatchesCount={openMatchesCount}
            finishedMatchesCount={finishedMatchesCount}
          />
          <div className="lg:hidden w-full py-3 px-4 font-semibold text-white flex items-center gap-2 bg-emerald-600">
            <h1 className="text-lg">Matches</h1>
          </div>
        </div>

        {loadingOpen ? (
          <div className="flex items-center justify-center text-green-600 flex-1">
            <div className="flex flex-col items-center">
              <LoaderCircle className="h-10 w-10 animate-spin" />
              <span className="mt-2 text-lg">Loading matches...</span>
            </div>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-gray-500 text-lg">
            No matches available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-4 mt-4">
            {filteredMatches.map((match) => (
              <a
                key={match.match_code}
                href={`/matches/${match.match_code}`}
                className="block"
              >
                <MatchCard match={match} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Matches;
