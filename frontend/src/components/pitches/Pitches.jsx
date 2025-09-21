import React, { useContext, useMemo, useState } from "react";
import PitchesSidebar from "./PitchesSidebar";
import { PitchesContext } from "../../context/PitchesContext";
import { LoaderCircle } from "lucide-react";
import { facilityIcons } from "../../assets/data/facilities";

const PitchCard = ({ pitch }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 cursor-pointer">
      <div className="flex flex-col sm:flex-row">
        {/* Image Placeholder */}
        <div className="w-full sm:w-1/4 h-40 bg-gray-200 flex items-center justify-center">
          {pitch.photo ? (
            <img
              src={
                "http://localhost:8000/storage/pitches/images/" + pitch.photo
              }
              alt={pitch.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-gray-500 text-xs">No Image</span>
          )}
        </div>

        {/* Card Content */}
        <div className="p-4 flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {pitch.name}
          </h3>
          <p className="text-xs text-gray-600 mb-2 line-clamp-2">
            {pitch.description || "No description available"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
            <p>
              <span className="font-medium">City:</span> {pitch.city.name}
            </p>
            <p>
              <span className="font-medium">Address:</span> {pitch.address}
            </p>
            <p>
              <span className="font-medium">Price:</span> {pitch.price_per_hour}{" "}
              DH /hour
            </p>
            <div className="flex flex-wrap gap-2 items-center">
              <span className="font-medium">Facilities:</span>
              {pitch.facilities.length > 0 ? (
                pitch.facilities.map((facility) => {
                  const { icon, label } =
                    facilityIcons[facility] || facilityIcons.default;
                  return (
                    <div
                      key={facility}
                      className="flex items-center gap-1 bg-gray-100 rounded-full px-2 py-0.5 text-xs text-gray-600"
                    >
                      {icon}
                      <span>
                        {typeof label === "function" ? label(facility) : label}
                      </span>
                    </div>
                  );
                })
              ) : (
                <span className="text-xs text-gray-600">None</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Pitches = () => {
  const context = useContext(PitchesContext);
  if (!context) {
    console.error("PitchesContext is not provided");
    return <div>Error: PitchesContext is not available</div>;
  }

  const { pitches, loading, availablePitchesCount, reservedPitchesCount } =
    context;
  const [cityFilter, setCityFilter] = useState("");
  const [selectedCities, setSelectedCities] = useState([]);
  const [priceRange, setPriceRange] = useState([50, 500]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);

  const filteredPitches = useMemo(() => {
    let result = pitches;

    // Apply city filter
    if (selectedCities.length > 0) {
      result = result.filter((pitch) =>
        selectedCities.some((city) => city.name === pitch.city.name)
      );
    } else if (cityFilter.trim()) {
      result = result.filter((pitch) =>
        pitch.city.name.toLowerCase().includes(cityFilter.toLowerCase())
      );
    }

    // Apply price filter
    result = result.filter(
      (pitch) =>
        pitch.price_per_hour >= priceRange[0] &&
        pitch.price_per_hour <= priceRange[1]
    );

    // Apply facilities filter
    if (selectedFacilities.length > 0) {
      result = result.filter((pitch) =>
        selectedFacilities.every((facility) =>
          pitch.facilities.includes(facility)
        )
      );
    }

    return result;
  }, [pitches, cityFilter, selectedCities, priceRange, selectedFacilities]);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      <div className="hidden lg:block">
        <PitchesSidebar
          cityFilter={cityFilter}
          onCityFilterChange={setCityFilter}
          selectedCities={selectedCities}
          onCityChange={setSelectedCities}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          selectedFacilities={selectedFacilities}
          onFacilitiesChange={setSelectedFacilities}
          availablePitchesCount={availablePitchesCount}
          reservedPitchesCount={reservedPitchesCount}
        />
      </div>

      <div className="flex-1 flex flex-col min-h-screen lg:ml-10 px-4 lg:px-0">
        <div className="hidden lg:block w-full py-3 px-4 font-semibold text-white flex items-center gap-2 rounded-lg bg-emerald-600">
          <h1 className="text-lg">Pitches</h1>
        </div>

        <div className="lg:hidden mb-4 mt-4">
          <PitchesSidebar
            cityFilter={cityFilter}
            onCityFilterChange={setCityFilter}
            selectedCities={selectedCities}
            onCityChange={setSelectedCities}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            selectedFacilities={selectedFacilities}
            onFacilitiesChange={setSelectedFacilities}
            availablePitchesCount={availablePitchesCount}
            reservedPitchesCount={reservedPitchesCount}
          />
          <div className="lg:hidden w-full py-3 px-4 font-semibold text-white flex items-center gap-2 bg-emerald-600">
            <h1 className="text-lg">Pitches</h1>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center text-green-600 flex-1">
            <div className="flex flex-col items-center">
              <LoaderCircle className="h-10 w-10 animate-spin" />
              <span className="mt-2 text-lg">Loading pitches...</span>
            </div>
          </div>
        ) : filteredPitches.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-gray-500 text-lg">
            No pitches available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 pb-4 mt-4">
            {filteredPitches.map((pitch) => (
              <a key={pitch.id} href={`/pitch/${pitch.id}`} className="block">
                <PitchCard pitch={pitch} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Pitches;
