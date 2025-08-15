import React, { useState, useEffect } from "react";
import { Calendar, Users, Trophy, Clock, MapPin, Settings } from "lucide-react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";

export default function CreateTournament() {
  const { getOwnerPitches, loading, error } = useOwnerDashboard();
  const [formData, setFormData] = useState({
    name: "",
    team_size: 5,
    max_teams: 16,
    pitch_id: "",
    registration_start: "",
    registration_end: "",
    tournament_start: "",
    has_group_stage: false,
    tournament_image: null,
  });

  const [errors, setErrors] = useState({});
  const [pitches, setPitches] = useState([]);
  const [submitStatus, setSubmitStatus] = useState(null);

  // Fetch all pitches
  useEffect(() => {
    const fetchedPitches = getOwnerPitches?.() || [];
    console.log("Fetched pitches:", fetchedPitches); // Debug log
    setPitches(fetchedPitches);
    if (
      fetchedPitches.length > 0 &&
      !fetchedPitches.some((pitch) => pitch.id === Number(formData.pitch_id))
    ) {
      console.log("Resetting pitch_id: no match found for", formData.pitch_id); // Debug log
      setFormData((prev) => ({ ...prev, pitch_id: "" }));
    }
  }, [getOwnerPitches, formData.pitch_id]);

  const validateForm = () => {
    const newErrors = {};
    const regStart = formData.registration_start
      ? new Date(formData.registration_start)
      : null;
    const regEnd = formData.registration_end
      ? new Date(formData.registration_end)
      : null;
    const tourStart = formData.tournament_start
      ? new Date(formData.tournament_start)
      : null;

    if (!formData.name) {
      newErrors.name = "Tournament name is required";
    }
    if (!formData.pitch_id) {
      newErrors.pitch_id = "Please select a pitch";
    }
    if (regStart && regEnd && regStart >= regEnd) {
      newErrors.registration_end =
        "Registration end must be after registration start";
    }
    if (regEnd && tourStart && regEnd >= tourStart) {
      newErrors.tournament_start =
        "Tournament start must be after registration end";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "file") {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    console.log("Form data updated:", { [name]: value }); // Debug log
    const newErrors = validateForm();
    setErrors(newErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setSubmitStatus("submitting");
      // Find the selected pitch to get its format
      const selectedPitch = pitches.find(
        (pitch) => pitch.id === Number(formData.pitch_id)
      );
      console.log("Selected pitch:", selectedPitch); // Debug log
      if (!selectedPitch) {
        throw new Error("No pitch selected");
      }
      const format = selectedPitch.format || "5v5";
      // Adjust team_size based on format (e.g., 5v5 -> 8 players)
      const teamSizeMap = {
        "1v1": 1 + 3,
        "2v2": 2 + 3,
        "5v5": 5 + 3,
        "7v7": 7 + 3,
        "11v11": 11 + 3,
      };
      const adjustedTeamSize = teamSizeMap[format] || 8;

      // Prepare form data for API
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("pitch_id", formData.pitch_id);
      formDataToSend.append("format", format);
      formDataToSend.append("team_size", adjustedTeamSize);
      formDataToSend.append("max_teams", formData.max_teams);
      formDataToSend.append("registration_start", formData.registration_start);
      formDataToSend.append("registration_end", formData.registration_end);
      formDataToSend.append("tournament_start", formData.tournament_start);
      formDataToSend.append(
        "has_group_stage",
        formData.has_group_stage ? "1" : "0"
      );
      if (formData.tournament_image) {
        formDataToSend.append("tournament_image", formData.tournament_image);
      }

      await ownerDashboardApi.storeTournament(formDataToSend);
      setSubmitStatus("success");
      setFormData({
        name: "",
        team_size: 5,
        max_teams: 16,
        pitch_id: "",
        registration_start: "",
        registration_end: "",
        tournament_start: "",
        has_group_stage: false,
        tournament_image: null,
      });
    } catch (err) {
      setSubmitStatus("error");
      setErrors({
        submit: err.response?.data?.message || "Failed to create tournament",
      });
    }
  };

  const teamOptions = [4, 8, 16];

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex items-center gap-3">
          <Trophy className="w-8 h-8 text-emerald-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Create Tournament
            </h1>
            <p className="text-gray-600">
              Set up a new tournament with teams and schedules
            </p>
          </div>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="space-y-8">
          {/* Tournament Image Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">
              Tournament Image
            </label>
            <div className="relative">
              <input
                type="file"
                name="tournament_image"
                accept="image/*"
                onChange={handleChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 file:cursor-pointer cursor-pointer border-2 border-dashed border-emerald-300 rounded-lg p-4"
              />
            </div>
          </div>

          {/* Basic Tournament Info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Tournament Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                placeholder="Enter tournament name"
                required
              />
              {errors.name && (
                <p className="text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Pitch
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  name="pitch_id"
                  value={formData.pitch_id}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 appearance-none bg-white transition-colors"
                  required
                >
                  <option value="">Select a pitch</option>
                  {loading ? (
                    <option disabled>Loading pitches...</option>
                  ) : error ? (
                    <option disabled>Error loading pitches</option>
                  ) : pitches.length > 0 ? (
                    pitches.map((pitch) => (
                      <option key={pitch.id} value={pitch.id}>
                        {pitch.name} ({pitch.format})
                      </option>
                    ))
                  ) : (
                    <option disabled>No pitches available</option>
                  )}
                </select>
                {errors.pitch_id && (
                  <p className="text-sm text-red-600">{errors.pitch_id}</p>
                )}
              </div>
            </div>
          </div>

          {/* Team Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Team Size
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  name="team_size"
                  value={formData.team_size}
                  onChange={handleChange}
                  min="1"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                  placeholder="Enter team size"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Max Teams
              </label>
              <select
                name="max_teams"
                value={formData.max_teams}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 appearance-none bg-white transition-colors"
              >
                {teamOptions.map((num) => (
                  <option key={num} value={num}>
                    {num} teams
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tournament Schedule */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                Tournament Schedule
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Registration Start
                </label>
                <input
                  type="datetime-local"
                  name="registration_start"
                  value={formData.registration_start}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                  required
                />
                {errors.registration_start && (
                  <p className="text-sm text-red-600">
                    {errors.registration_start}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Registration End
                </label>
                <input
                  type="datetime-local"
                  name="registration_end"
                  value={formData.registration_end}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                  required
                />
                {errors.registration_end && (
                  <p className="text-sm text-red-600">
                    {errors.registration_end}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Tournament Start
                </label>
                <input
                  type="datetime-local"
                  name="tournament_start"
                  value={formData.tournament_start}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                  required
                />
                {errors.tournament_start && (
                  <p className="text-sm text-red-600">
                    {errors.tournament_start}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tournament Settings */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                Tournament Settings
              </h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="group_stage"
                  name="has_group_stage"
                  checked={formData.has_group_stage}
                  onChange={handleChange}
                  className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 focus:ring-2"
                />
                <label
                  htmlFor="group_stage"
                  className="ml-3 text-sm font-medium text-gray-700"
                >
                  Include group stage
                </label>
              </div>
            </div>
          </div>

          {/* Group Stage Info */}
          {formData.has_group_stage && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-5 h-5 text-emerald-600" />
                <h4 className="font-medium text-emerald-800">
                  Group Stage Configuration
                </h4>
              </div>
              <p className="text-sm text-emerald-700">
                Teams will be divided into groups for round-robin matches, with
                top teams advancing to knockout rounds.
              </p>
            </div>
          )}

          {/* Submit Button and Status */}
          <div className="pt-6 border-t border-gray-200">
            {submitStatus === "success" && (
              <p className="text-sm text-green-600 mb-4">
                Tournament created successfully!
              </p>
            )}
            {submitStatus === "error" && (
              <p className="text-sm text-red-600 mb-4">{errors.submit}</p>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitStatus === "submitting"}
              className={`w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-emerald-700 hover:to-emerald-800 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-[1.02] ${
                submitStatus === "submitting"
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              {submitStatus === "submitting"
                ? "Creating..."
                : "Create Tournament"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
