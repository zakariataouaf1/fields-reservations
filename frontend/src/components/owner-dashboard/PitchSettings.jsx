import React, { useState, useEffect, useRef } from "react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import { useParams } from "react-router-dom";
import {
  Camera,
  Upload,
  X,
  Plus,
  Save,
  Clock,
  MapPin,
  DollarSign,
  Settings,
  Image as ImageIcon,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
} from "lucide-react";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";

// Custom Time Picker Component
const CustomTimePicker = ({ value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <div
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 flex items-center justify-between cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{value || placeholder}</span>
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </div>
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {options.map((option) => (
            <div
              key={option}
              className="px-3 py-2 text-sm hover:bg-emerald-50 cursor-pointer"
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function PitchSettings() {
  const { pitchId } = useParams();
  const { getOwnerPitches, refreshData } = useOwnerDashboard();

  // Find the pitch data
  const pitches = getOwnerPitches();
  const pitch = pitches?.find((p) => p.id === parseInt(pitchId));

  // State management
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    price_per_hour: "",
    format: "5v5",
    surface_type: "artificial",
    is_active: true,
    sheltered: false,
    cameras: false,
    seating_available: false,
  });

  const [mainImage, setMainImage] = useState(null);
  const [additionalImages, setAdditionalImages] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [newFacility, setNewFacility] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [timeErrors, setTimeErrors] = useState({}); // Store time validation errors

  // Initialize form data when pitch is loaded
  useEffect(() => {
    if (pitch) {
      setFormData({
        name: pitch.name || "",
        address: pitch.address || "",
        description: pitch.description || "",
        price_per_hour: pitch.price_per_hour || "",
        format: pitch.format || "5v5",
        surface_type: pitch.surface_type || "artificial",
        is_active: Boolean(pitch.is_active),
        sheltered: Boolean(pitch.sheltered),
        cameras: Boolean(pitch.cameras),
        seating_available: Boolean(pitch.seating_available),
      });

      setMainImage(pitch.photo);
      setAdditionalImages(pitch.images || []);
      // Initialize availability for all days
      const days = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      const initializedAvailability = days.map((day, index) => {
        const existing = (pitch.availability || []).find(
          (a) => a.day_of_week === day
        );
        return (
          existing || {
            day_of_week: day,
            start_time: "09:00:00",
            end_time: "18:00:00",
            is_available: 0,
          }
        );
      });
      // Validate all days on initialization
      const initialErrors = {};
      initializedAvailability.forEach((avail, index) => {
        if (avail.is_available) {
          const startHours = parseInt(avail.start_time.split(":")[0], 10);
          const endHours = parseInt(avail.end_time.split(":")[0], 10);
          if (endHours <= startHours) {
            initialErrors[index] = "End time must be after start time";
          }
        }
      });
      setAvailability(initializedAvailability);
      setTimeErrors(initialErrors);
      setFacilities(pitch.facilities || []);
    }
  }, [pitch]);

  const days = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const formatOptions = ["5v5", "7v7", "11v11"];
  const surfaceTypes = ["artificial", "natural", "futsal"];
  const availableFacilities = [
    "Showers",
    "Parking",
    "Changing Rooms",
    "First Aid",
    "Refreshments",
    "WiFi",
    "Sound System",
  ];
  // Hourly options for time dropdowns
  const hourOptions = Array.from(
    { length: 24 },
    (_, i) => i.toString().padStart(2, "0") + ":00"
  );

  // Validate all active days
  const validateAvailability = (availability) => {
    const errors = {};
    availability.forEach((avail, index) => {
      if (avail.is_available) {
        const startHours = parseInt(avail.start_time.split(":")[0], 10);
        const endHours = parseInt(avail.end_time.split(":")[0], 10);
        if (endHours <= startHours) {
          errors[index] = "End time must be after start time";
        }
      }
    });
    return errors;
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggle = (field) => {
    setFormData((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleAvailabilityChange = (dayIndex, field, value) => {
    const updatedAvailability = [...availability];
    const currentDay = updatedAvailability[dayIndex] || {
      day_of_week: days[dayIndex],
      start_time: "09:00:00",
      end_time: "18:00:00",
      is_available: 1,
    };

    // Update the field
    updatedAvailability[dayIndex] = {
      ...currentDay,
      [field]: value + ":00", // Append :00 for HH:00:00 format
      day_of_week: days[dayIndex],
      is_available: currentDay.is_available ?? 1,
    };

    // Validate all days
    const newErrors = validateAvailability(updatedAvailability);
    console.log(
      "handleAvailabilityChange - Availability:",
      updatedAvailability,
      "TimeErrors:",
      newErrors
    );
    setAvailability(updatedAvailability);
    setTimeErrors(newErrors);
  };

  const toggleDayAvailability = (dayIndex) => {
    const updatedAvailability = [...availability];
    updatedAvailability[dayIndex] = {
      ...updatedAvailability[dayIndex],
      day_of_week: days[dayIndex],
      start_time: updatedAvailability[dayIndex].start_time || "09:00:00",
      end_time: updatedAvailability[dayIndex].end_time || "18:00:00",
      is_available: updatedAvailability[dayIndex].is_available ? 0 : 1,
    };
    // Clear error when toggling off
    const newErrors = validateAvailability(updatedAvailability);
    console.log(
      "toggleDayAvailability - Availability:",
      updatedAvailability,
      "TimeErrors:",
      newErrors
    );
    setAvailability(updatedAvailability);
    setTimeErrors(newErrors);
  };

  const addFacility = () => {
    if (newFacility && !facilities.includes(newFacility)) {
      setFacilities([...facilities, newFacility]);
      setNewFacility("");
    }
  };

  const removeFacility = (facility) => {
    setFacilities(facilities.filter((f) => f !== facility));
  };

  const handleImageUpload = (e, type, index = null) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (type === "main") {
        setMainImage(event.target.result);
      } else if (type === "additional") {
        if (index !== null) {
          const updated = [...additionalImages];
          updated[index] = event.target.result;
          setAdditionalImages(updated);
        } else {
          if (additionalImages.length < 5) {
            setAdditionalImages([...additionalImages, event.target.result]);
          }
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const removeAdditionalImage = (index) => {
    setAdditionalImages(additionalImages.filter((_, i) => i !== index));
  };

  const handleSaveChanges = async () => {
    setError(null);
    setSuccess(null);

    // Check for time validation errors
    if (Object.keys(timeErrors).length > 0) {
      setError("Please fix time validation errors before saving.");
      return;
    }

    try {
      const data = {
        ...formData,
        main_image: mainImage,
        additional_images: additionalImages,
        availability: availability.map((avail, index) => ({
          day_of_week: days[index],
          start_time: avail.start_time || "09:00:00",
          end_time: avail.end_time || "18:00:00",
          is_available: avail.is_available ?? 0,
        })),
        facilities,
      };

      await ownerDashboardApi.updatePitch(pitchId, data);
      setSuccess("Pitch updated successfully!");
      refreshData(); // Refresh OwnerDashboardContext data
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update pitch");
      console.error("Error updating pitch:", err);
    }
  };

  if (!pitch) {
    return (
      <div className="px-6 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <h3 className="text-red-800 font-medium">Pitch Not Found</h3>
          <p className="text-red-700 mt-2">
            The requested pitch could not be found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Pitch Settings
            </h1>
            <p className="text-gray-600">
              Manage your pitch details and availability
            </p>
          </div>
          <button
            onClick={handleSaveChanges}
            disabled={Object.keys(timeErrors).length > 0}
            className={`bg-emerald-600 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center space-x-2 cursor-pointer ${
              Object.keys(timeErrors).length > 0
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-emerald-700"
            }`}
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
        {success && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700">{success}</p>
          </div>
        )}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Basic Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pitch Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) =>
                      handleInputChange("address", e.target.value)
                    }
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Describe your pitch..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price per Hour (MAD)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      value={formData.price_per_hour}
                      onChange={(e) =>
                        handleInputChange("price_per_hour", e.target.value)
                      }
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Format
                  </label>
                  <select
                    value={formData.format}
                    onChange={(e) =>
                      handleInputChange("format", e.target.value)
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    {formatOptions.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Pitch Features */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Pitch Features
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Surface Type
                </label>
                <select
                  value={formData.surface_type}
                  onChange={(e) =>
                    handleInputChange("surface_type", e.target.value)
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  {surfaceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Sheltered
                  </span>
                  <button
                    onClick={() => handleToggle("sheltered")}
                    className="flex items-center"
                  >
                    {formData.sheltered ? (
                      <ToggleRight className="w-8 h-8 text-emerald-500" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-400" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Cameras Available
                  </span>
                  <button
                    onClick={() => handleToggle("cameras")}
                    className="flex items-center"
                  >
                    {formData.cameras ? (
                      <ToggleRight className="w-8 h-8 text-emerald-500" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-400" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Seating Available
                  </span>
                  <button
                    onClick={() => handleToggle("seating_available")}
                    className="flex items-center"
                  >
                    {formData.seating_available ? (
                      <ToggleRight className="w-8 h-8 text-emerald-500" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-400" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Active Status
                  </span>
                  <button
                    onClick={() => handleToggle("is_active")}
                    className="flex items-center"
                  >
                    {formData.is_active ? (
                      <ToggleRight className="w-8 h-8 text-emerald-500" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Facilities */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Additional Facilities
            </h2>

            <div className="space-y-4">
              <div className="flex space-x-2">
                <select
                  value={newFacility}
                  onChange={(e) => setNewFacility(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">Select a facility...</option>
                  {availableFacilities
                    .filter((f) => !facilities.includes(f))
                    .map((facility) => (
                      <option key={facility} value={facility}>
                        {facility}
                      </option>
                    ))}
                </select>
                <button
                  onClick={addFacility}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg transition-colors duration-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {facilities.map((facility, index) => (
                  <span
                    key={index}
                    className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                  >
                    <span>{facility}</span>
                    <button
                      onClick={() => removeFacility(facility)}
                      className="text-emerald-500 hover:text-emerald-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Images */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Images</h2>

            {/* Main Image */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Main Image
              </label>
              <div className="relative">
                {mainImage ? (
                  <div className="relative">
                    <img
                      src={
                        mainImage.startsWith("data:image")
                          ? mainImage
                          : `http://localhost:8000/storage/pitches/images/${mainImage}`
                      }
                      alt="Main"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <label className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center cursor-pointer rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-200">
                      <Camera className="w-8 h-8 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "main")}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <label className="w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-emerald-400 transition-colors duration-200">
                    <div className="text-center">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">
                        Click to upload main image
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "main")}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Additional Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Images (Max 5)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="relative">
                    {additionalImages[index] ? (
                      <div className="relative">
                        <img
                          src={
                            additionalImages[index].startsWith("data:image")
                              ? additionalImages[index]
                              : `http://localhost:8000/storage/pitches/images/${additionalImages[index]}`
                          }
                          alt={`Additional ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removeAdditionalImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <label className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center cursor-pointer rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-200">
                          <Camera className="w-4 h-4 text-white" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleImageUpload(e, "additional", index)
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    ) : (
                      <label className="w-full h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-emerald-400 transition-colors duration-200">
                        <ImageIcon className="w-4 h-4 text-gray-400" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e, "additional")}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Availability Schedule */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Availability Schedule
            </h2>

            <div className="space-y-4">
              {days.map((day, index) => {
                const dayData = availability[index] || {};
                const isAvailable = dayData.is_available === 1;

                return (
                  <div
                    key={day}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium text-gray-900 capitalize">
                        {day}
                      </span>
                      <button
                        onClick={() => toggleDayAvailability(index)}
                        className="flex items-center"
                      >
                        {isAvailable ? (
                          <ToggleRight className="w-6 h-6 text-emerald-500" />
                        ) : (
                          <ToggleLeft className="w-6 h-6 text-gray-400" />
                        )}
                      </button>
                    </div>

                    {isAvailable && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Start Time
                          </label>
                          <CustomTimePicker
                            value={dayData.start_time?.slice(0, 5) || "09:00"}
                            onChange={(value) =>
                              handleAvailabilityChange(
                                index,
                                "start_time",
                                value
                              )
                            }
                            options={hourOptions}
                            placeholder="Select start time"
                          />
                          {timeErrors[index] && (
                            <p className="mt-1 text-xs text-red-600">
                              {timeErrors[index]}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            End Time
                          </label>
                          <CustomTimePicker
                            value={dayData.end_time?.slice(0, 5) || "18:00"}
                            onChange={(value) =>
                              handleAvailabilityChange(index, "end_time", value)
                            }
                            options={hourOptions}
                            placeholder="Select end time"
                          />
                          {timeErrors[index] && (
                            <p className="mt-1 text-xs text-red-600">
                              {timeErrors[index]}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
