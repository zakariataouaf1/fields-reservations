import React, { useContext, useMemo } from "react";
import { ChevronDown, Check, CalendarCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cities } from "../../assets/data/cities";
import { Skeleton } from "@/components/ui/skeleton";
import { MatchesContext } from "../../context/MatchesContext";

const MatchesSidebar = React.memo(
  ({
    cityFilter,
    onCityFilterChange,
    selectedCities,
    onCityChange,
    activeTab,
    onTabChange,
    openMatchesCount = 0,
    finishedMatchesCount = 0,
  }) => {
    const { loadingOpen, loadingFinished } = useContext(MatchesContext);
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

    const openCountDisplay = useMemo(
      () => <span className="text-sm bg-gray-100">{openMatchesCount}</span>,
      [openMatchesCount]
    );

    const finishedCountDisplay = useMemo(
      () => (
        <span className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full">
          {finishedMatchesCount}
        </span>
      ),
      [finishedMatchesCount]
    );

    return (
      <div className="flex flex-col items-start w-full lg:w-80 lg:sticky lg:top-0 lg:h-fit">
        <button className="cursor-pointer w-full py-3.5 px-4 font-semibold text-white flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 transition-colors duration-300">
          <CalendarCheck className="w-5 h-5" />
          BOOK PITCH
        </button>

        <div className="w-full bg-white border border-gray-200 rounded-md shadow-sm mb-4 lg:mb-8 mt-5 overflow-hidden">
          <div className="flex lg:hidden">
            <button
              onClick={() => onTabChange("new")}
              className={`flex-1 flex items-center justify-between p-3 text-left border-r border-gray-200 last:border-r-0 relative transition-all duration-200 ${
                activeTab === "new"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium ">New</span>
              {loadingOpen ? (
                <Skeleton className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full " />
              ) : (
                <Skeleton className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full text-emerald-600">
                  {openCountDisplay}
                </Skeleton>
              )}
            </button>

            <button
              onClick={() => onTabChange("finished")}
              className={`flex-1 flex items-center justify-between p-3 text-left relative transition-all duration-200 ${
                activeTab === "finished"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Finished</span>
              {loadingFinished ? (
                <Skeleton className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full" />
              ) : (
                finishedCountDisplay
              )}
            </button>
          </div>

          <div className="hidden lg:flex lg:flex-col">
            <button
              onClick={() => onTabChange("new")}
              className={`w-full flex items-center justify-between p-3 text-left border-b border-gray-200 last:border-b-0 relative transition-all duration-200 ${
                activeTab === "new"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">New</span>

              {loadingOpen ? (
                <Skeleton className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full " />
              ) : (
                <Skeleton className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full text-emerald-600">
                  {openCountDisplay}
                </Skeleton>
              )}
            </button>

            <button
              onClick={() => onTabChange("finished")}
              className={`w-full flex items-center justify-between p-3 text-left relative transition-all duration-200 ${
                activeTab === "finished"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-600"
                  : "bg-white hover:bg-gray-50 text-gray-700 border-l-4 border-l-transparent"
              }`}
            >
              <span className="font-medium">Finished</span>
              {loadingFinished ? (
                <Skeleton className="flex items-center justify-center text-sm font-bold bg-gray-100 h-8 w-8 rounded-full" />
              ) : (
                finishedCountDisplay
              )}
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
    prevProps.openMatchesCount === nextProps.openMatchesCount &&
    prevProps.finishedMatchesCount === nextProps.finishedMatchesCount
);

export default MatchesSidebar;
