import React, { useMemo } from "react";
import { ChevronDown, Check, CalendarCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cities } from "../../assets/data/cities";

const PitchesSidebar = React.memo(
  ({
    cityFilter,
    onCityFilterChange,
    selectedCities,
    onCityChange,
    priceRange,
    onPriceRangeChange,
    selectedFacilities,
    onFacilitiesChange,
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

    const facilities = [
      { id: "parking", label: "Parking" },
      { id: "showers", label: "Showers" },
      { id: "changing_rooms", label: "Changing Rooms" },
      { id: "lighting", label: "Lighting" },
    ];

    return (
      <div className="flex flex-col items-start w-full lg:w-80 lg:sticky lg:top-0 lg:h-fit -mt-5">
        <div className="w-full bg-white border border-gray-200 p-4 rounded-md shadow-sm flex flex-col gap-4 mt-5">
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

          <h3 className="text-gray-600 font-medium mb-2">Filter by Price</h3>
          <div className="flex flex-col gap-2">
            <Slider
              min={50}
              max={500}
              step={10}
              value={priceRange}
              onValueChange={onPriceRangeChange}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span>${priceRange[0]}</span>
              <span>${priceRange[1]}</span>
            </div>
          </div>

          <h3 className="text-gray-600 font-medium mb-2">
            Filter by Facilities
          </h3>
          <div className="flex flex-col gap-2">
            {facilities.map((facility) => (
              <div key={facility.id} className="flex items-center space-x-2">
                <Checkbox
                  id={facility.id}
                  checked={selectedFacilities.includes(facility.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      onFacilitiesChange([...selectedFacilities, facility.id]);
                    } else {
                      onFacilitiesChange(
                        selectedFacilities.filter((id) => id !== facility.id)
                      );
                    }
                  }}
                />
                <Label htmlFor={facility.id}>{facility.label}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
  (prevProps, nextProps) =>
    prevProps.cityFilter === nextProps.cityFilter &&
    prevProps.selectedCities === nextProps.selectedCities &&
    prevProps.priceRange === nextProps.priceRange &&
    prevProps.selectedFacilities === nextProps.selectedFacilities
);

export default PitchesSidebar;
