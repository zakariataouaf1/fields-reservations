import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { PitchesContext } from "../../context/PitchesContext";
import { facilityIcons } from "../../assets/data/facilities";
import CalendarBook from "../ui/CalendarBook";
import { Button } from "@/components/ui/button";
import pitchApi from "../../services/pitches/pitchApi";

const Pitch = ({ id = 1 }) => {
  const navigate = useNavigate();
  const { pitches, loading: contextLoading } = useContext(PitchesContext);
  const [pitch, setPitch] = useState(null);
  const BASE_URL = "http://localhost:8000/storage/pitches/images/";
  const [mainImage, setMainImage] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [duration, setDuration] = useState("1");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [timeSlots, setTimeSlots] = useState({
    oneHourSlots: [],
    twoHourSlots: [],
  });
  const [timeSlotsLoading, setTimeSlotsLoading] = useState(false);

  useEffect(() => {
    const fetchPitch = async () => {
      try {
        const response = await pitchApi.getPitch(id, undefined);
        console.log("Pitch from API:", response.data.pitch);
        setPitch({
          ...response.data.pitch,
          price_per_hour: parseFloat(response.data.pitch.price_per_hour) || 0,
          facilities: Array.isArray(response.data.pitch.facilities)
            ? response.data.pitch.facilities.map((facility) =>
                facility.toLowerCase().replace(/\s+/g, "_")
              )
            : [],
        });
      } catch (error) {
        console.error("Error fetching pitch:", error);
        setPitch(null);
        setMainImage(null);
      }
    };
    fetchPitch();
  }, [id, pitches, contextLoading]);

  useEffect(() => {
    const fetchTimeSlots = async () => {
      try {
        setTimeSlotsLoading(true);
        const date =
          selectedDate instanceof Date && !isNaN(selectedDate.getTime())
            ? selectedDate
                .toLocaleDateString("en-CA", {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                })
                .split("/")
                .reverse()
                .join("-")
            : undefined;
        console.log("Pitch Selected Date:", selectedDate, "Formatted:", date);
        const response = await pitchApi.getPitch(id, date);
        console.log("API Response:", response.data);
        setTimeSlots(
          response.data.timeSlots &&
            Array.isArray(response.data.timeSlots.oneHourSlots) &&
            Array.isArray(response.data.timeSlots.twoHourSlots)
            ? response.data.timeSlots
            : { oneHourSlots: [], twoHourSlots: [] }
        );
      } catch (error) {
        console.error("Error fetching time slots:", error);
        setTimeSlots({ oneHourSlots: [], twoHourSlots: [] });
      } finally {
        setTimeSlotsLoading(false);
      }
    };
    fetchTimeSlots();
  }, [id, selectedDate]);

  const handlePayPalPayment = () => {
    if (!pitch || isNaN(pitch.price_per_hour)) {
      console.error("Invalid pitch or price_per_hour:", pitch);
      return;
    }
    const pricePerHour = parseFloat(pitch.price_per_hour) || 0;
    const bookingData = {
      pitchId: id,
      pitchName: pitch.name || "Unknown Pitch",
      selectedDate,
      duration,
      selectedTimeSlot,
      pricePerHour,
      totalAmount: duration === "1" ? pricePerHour : pricePerHour * 2,
      location: pitch.city?.name || "Unknown Location",
    };
    console.log("Navigating with bookingData:", bookingData);
    navigate(`/pitch/${id}/payment`, { state: { bookingData } });
  };

  if (contextLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 text-center">Loading...</div>
    );
  }

  if (!pitch) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 text-center">
        Pitch not found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-1">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {pitch.name}
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              📍{" "}
              {pitch.city && pitch.city.name
                ? pitch.city.name
                : "Unknown Location"}
            </span>
            <span className="flex items-center gap-1">
              💰 {pitch.price_per_hour.toFixed(2)} DH/hour
            </span>
            <span className="flex items-center gap-1">
              ⭐ 4.8 (124 reviews)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
              {mainImage ? (
                <img
                  src={BASE_URL + mainImage}
                  alt={pitch.name}
                  className="w-full h-[400px] object-cover"
                  onError={(e) => {
                    console.error(
                      "Main image failed to load:",
                      BASE_URL + mainImage
                    );
                    e.target.src = "/placeholder.jpg";
                  }}
                />
              ) : (
                <div className="w-full h-[400px] bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">No image available</span>
                </div>
              )}
              <div className="p-6">
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {(Array.isArray(pitch.photos) ? pitch.photos : []).map(
                    (photo, index) => (
                      <img
                        key={index}
                        src={BASE_URL + photo}
                        alt={`${pitch.name} ${index + 1}`}
                        className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 flex-shrink-0 ${
                          mainImage === photo
                            ? "border-emerald-600"
                            : "border-gray-200"
                        } hover:border-emerald-400 transition-colors`}
                        onClick={() => setMainImage(photo)}
                      />
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mt-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                About This Pitch
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {pitch.description ||
                  "Experience top-quality football action at this premium pitch. Perfect for casual games, training sessions, or competitive matches. Our facility offers excellent playing conditions with professional-grade surfaces."}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <p>
                    <span className="font-medium text-gray-900">
                      Surface Type:
                    </span>{" "}
                    {pitch.surface_type || "Artificial Grass"}
                  </p>
                  <p>
                    <span className="font-medium text-gray-900">
                      Pitch Format:
                    </span>{" "}
                    {pitch.format || "Unknown"}
                  </p>
                  <p>
                    <span className="font-medium text-gray-900">
                      Sheltered :
                    </span>{" "}
                    {pitch.sheltered}
                  </p>
                </div>
                <div className="space-y-2">
                  <p>
                    <span className="font-medium text-gray-900">
                      Seating Available :
                    </span>{" "}
                    {pitch.seating_available && "Yes"}
                  </p>
                  <p>
                    <span className="font-medium text-gray-900">Cameras:</span>{" "}
                    {pitch.has_cameras && "Yes"}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mt-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Facilities & Amenities
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {pitch.facilities && pitch.facilities.length > 0 ? (
                  pitch.facilities.map((facility) => {
                    const { icon, label } =
                      facilityIcons[facility] || facilityIcons.default;
                    return (
                      <div
                        key={facility}
                        className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-3 text-sm text-gray-700"
                      >
                        <span className="text-emerald-600">{icon}</span>
                        <span className="font-medium">
                          {typeof label === "function"
                            ? label(facility)
                            : label}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <span className="text-sm text-gray-600">
                    No facilities listed
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mt-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Location & Contact
              </h2>
              <div className="space-y-3">
                <p className="flex items-start gap-2">
                  <span className="text-emerald-600 mt-1">📍</span>
                  <span className="text-gray-700">
                    {pitch.address || "Address not available"}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-emerald-600">📞</span>
                  <span className="text-gray-700">{pitch.owner_phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-emerald-600">✉️</span>
                  <span className="text-gray-700">{pitch.owner_email}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                  Book Your Slot
                </h2>

                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-emerald-700">
                      {pitch.price_per_hour.toFixed(2)} DH
                    </span>
                    <span className="text-sm text-emerald-600">per hour</span>
                  </div>
                  <p className="text-xs text-emerald-600 mt-1">
                    Best price guarantee
                  </p>
                </div>

                <CalendarBook
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                />

                <div className="flex gap-2 mt-6">
                  <Button
                    variant={duration === "1" ? "default" : "outline"}
                    className={`flex-1 ${
                      duration === "1"
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-white hover:bg-emerald-50 border-emerald-200"
                    } text-sm font-medium`}
                    onClick={() => {
                      setDuration("1");
                      setSelectedTimeSlot(null);
                    }}
                  >
                    1 Hour
                  </Button>
                  <Button
                    variant={duration === "2" ? "default" : "outline"}
                    className={`flex-1 ${
                      duration === "2"
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-white hover:bg-emerald-50 border-emerald-200"
                    } text-sm font-medium`}
                    onClick={() => {
                      setDuration("2");
                      setSelectedTimeSlot(null);
                    }}
                  >
                    2 Hours
                  </Button>
                </div>

                {selectedDate && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Available Times
                    </h3>
                    {timeSlotsLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                      </div>
                    ) : (
                      <div className="max-h-48 overflow-y-auto border border-gray-100 rounded-lg p-3">
                        <div className="grid grid-cols-2 gap-2">
                          {Array.isArray(
                            duration === "1"
                              ? timeSlots.oneHourSlots
                              : timeSlots.twoHourSlots
                          ) ? (
                            (duration === "1"
                              ? timeSlots.oneHourSlots
                              : timeSlots.twoHourSlots
                            ).map((slot) => (
                              <Button
                                key={slot}
                                variant="outline"
                                className={`text-sm font-medium transition-all duration-200 transform hover:scale-105 ${
                                  selectedTimeSlot === slot
                                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-200"
                                    : "bg-white text-gray-700 border-gray-200 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-emerald-100 hover:border-emerald-300 hover:text-emerald-700"
                                }`}
                                onClick={() => setSelectedTimeSlot(slot)}
                              >
                                {slot}
                              </Button>
                            ))
                          ) : (
                            <div className="col-span-2 text-center py-6">
                              <p className="text-sm text-gray-500 font-medium">
                                No available times
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-6 space-y-3">
                  <Button
                    variant="default"
                    className="w-full bg-emerald-600 text-white hover:bg-emerald-700 font-medium py-3"
                    disabled={!selectedTimeSlot}
                  >
                    Reserve Now -{" "}
                    {(duration === "1"
                      ? pitch.price_per_hour
                      : pitch.price_per_hour * 2
                    ).toFixed(2)}{" "}
                    DH
                  </Button>

                  <Button
                    onClick={handlePayPalPayment}
                    disabled={!selectedTimeSlot}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 flex items-center justify-center gap-2 transition-all duration-200"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                      <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a9.124 9.124 0 0 1-.077.437c-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106-.32 2.027a.641.641 0 0 0 .633.74h4.608c.524 0 .968-.382 1.05-.9l.738-4.68h2.19c4.298 0 7.664-1.747 8.647-6.797.64-3.29-.09-5.549-1.462-6.63z" />
                    </svg>
                    Pay with PayPal
                  </Button>

                  <p className="text-xs text-center text-gray-500">
                    Free cancellation up to 1 hour before start time
                  </p>
                </div>

                <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-semibold text-red-800 mb-2">
                    Important Rules
                  </h4>
                  <ul className="text-xs text-red-700 space-y-1">
                    <li>• No cancellations within 1 hour of match start</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pitch;
