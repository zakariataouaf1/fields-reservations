import React, { useMemo } from "react";
import { ChevronDown, Check, Trophy } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

// Static cities data
const cities = [
  { code: "NYC", name: "New York" },
  { code: "LAX", name: "Los Angeles" },
  { code: "CHI", name: "Chicago" },
  { code: "MIA", name: "Miami" },
  { code: "LAS", name: "Las Vegas" },
  { code: "SF", name: "San Francisco" },
  { code: "BOS", name: "Boston" },
  { code: "SEA", name: "Seattle" },
  { code: "ATL", name: "Atlanta" },
  { code: "DEN", name: "Denver" },
];

const TournamentSidebar = React.memo(
  ({
    cityFilter,
    onCityFilterChange,
    selectedCities,
    onCityChange,
    activeTab,
    onTabChange,
    upcomingTournamentsCount = 5,
    activeTournamentsCount = 8,
    completedTournamentsCount = 15,
  }) => {
    const filteredCities = useMemo(() => {
      if (!cityFilter) return cities;
      return cities.filter((city) =>
        city.name.toLowerCase().includes(cityFilter.toLowerCase())
      );
    }, [cityFilter]);

    const toggleCity = (city) => {
      if (selectedCities.includes(city)) {
        onCityChange(selectedCities.filter((c) => c !== city));
      } else {
        onCityChange([...selectedCities, city]);
      }
    };

    const upcomingCountDisplay = useMemo(
      () => (
        <span className="text-sm bg-gray-100">{upcomingTournamentsCount}</span>
      ),
      [upcomingTournamentsCount]
    );

    const activeCountDisplay = useMemo(
      () => (
        <span className="text-sm bg-gray-100">{activeTournamentsCount}</span>
      ),
      [activeTournamentsCount]
    );

    const completedCountDisplay = useMemo(
      () => (
        <span className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full">
          {completedTournamentsCount}
        </span>
      ),
      [completedTournamentsCount]
    );

    return (
      <div className="flex flex-col items-start w-full lg:w-80 lg:sticky lg:top-0 lg:h-fit">
        <button className="cursor-pointer w-full py-3.5 px-4 font-semibold text-white flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 transition-colors duration-300">
          <Trophy className="w-5 h-5" />
          REGISTER TOURNAMENT
        </button>

        <div className="w-full bg-white border border-gray-200 rounded-md shadow-sm mb-4 lg:mb-8 mt-5 overflow-hidden">
          <div className="flex lg:hidden">
            <button
              onClick={() => onTabChange("upcoming")}
              className={`flex-1 flex items-center justify-between p-3 text-left border-r border-gray-200 last:border-r-0 relative transition-all duration-200 ${
                activeTab === "upcoming"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Upcoming</span>
              <span className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full text-emerald-600">
                {upcomingCountDisplay}
              </span>
            </button>

            <button
              onClick={() => onTabChange("active")}
              className={`flex-1 flex items-center justify-between p-3 text-left border-r border-gray-200 last:border-r-0 relative transition-all duration-200 ${
                activeTab === "active"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Active</span>
              <span className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full text-emerald-600">
                {activeCountDisplay}
              </span>
            </button>

            <button
              onClick={() => onTabChange("completed")}
              className={`flex-1 flex items-center justify-between p-3 text-left relative transition-all duration-200 ${
                activeTab === "finished"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Completed</span>
              {completedCountDisplay}
            </button>
          </div>

          <div className="hidden lg:flex lg:flex-col">
            <button
              onClick={() => onTabChange("upcoming")}
              className={`w-full flex items-center justify-between p-3 text-left border-b border-gray-200 last:border-b-0 relative transition-all duration-200 ${
                activeTab === "upcoming"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Upcoming</span>
              <span className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full text-emerald-600">
                {upcomingCountDisplay}
              </span>
            </button>

            <button
              onClick={() => onTabChange("active")}
              className={`w-full flex items-center justify-between p-3 text-left border-b border-gray-200 last:border-b-0 relative transition-all duration-200 ${
                activeTab === "active"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Active</span>
              <span className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full text-emerald-600">
                {activeCountDisplay}
              </span>
            </button>

            <button
              onClick={() => onTabChange("finished")}
              className={`w-full flex items-center justify-between p-3 text-left relative transition-all duration-200 ${
                activeTab === "finished"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Completed</span>
              {completedCountDisplay}
            </button>
          </div>
        </div>

        <div className="w-full bg-white border border-gray-200 p-4 rounded-md shadow-sm flex flex-col gap-4">
          <h3 className="text-gray-600 font-medium mb-2">Filter by City</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full justify-between">
                {selectedCities.length > 0
                  ? selectedCities.map((city) => city.name).join(", ")
                  : "Select cities"}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-70 max-h-60 overflow-auto p-3"
              align="start"
              side="bottom"
            >
              <Input
                type="text"
                placeholder="Type city name..."
                value={cityFilter}
                onChange={(e) => onCityFilterChange(e.target.value)}
                autoFocus
                className="mb-2"
              />
              <div>
                {filteredCities.length === 0 ? (
                  <p className="text-sm text-gray-500">No cities found.</p>
                ) : (
                  filteredCities.map((city) => {
                    const isSelected = selectedCities.some(
                      (c) => c.code === city.code
                    );
                    return (
                      <button
                        key={city.code}
                        type="button"
                        onClick={() => toggleCity(city)}
                        className="flex items-center w-full px-2 py-1 rounded hover:bg-gray-100 focus:outline-none"
                      >
                        <Check
                          className={`mr-2 h-4 w-4 ${
                            isSelected
                              ? "opacity-100 text-emerald-600"
                              : "opacity-0"
                          }`}
                        />
                        <span className={isSelected ? "font-medium" : ""}>
                          {city.name}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  },
  (prevProps, nextProps) =>
    prevProps.cityFilter === nextProps.cityFilter &&
    prevProps.selectedCities === nextProps.selectedCities &&
    prevProps.activeTab === nextProps.activeTab &&
    prevProps.activeTournamentsCount === nextProps.activeTournamentsCount &&
    prevProps.completedTournamentsCount ===
      nextProps.completedTournamentsCount &&
    prevProps.upcomingTournamentsCount === nextProps.upcomingTournamentsCount
);

export default TournamentSidebar;
