import React, { createContext, useState, useEffect, useCallback } from "react";
import pitchApi from "../services/pitches/pitchApi";

export const PitchesContext = createContext();

export const PitchesProvider = ({ children }) => {
  const [pitches, setPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availablePitchesCount, setAvailablePitchesCount] = useState(5);
  const [reservedPitchesCount, setReservedPitchesCount] = useState(10);

  const fetchPitches = useCallback(async () => {
    try {
      setLoading(true);
      const response = await pitchApi.getAllPitches();
      const normalizedPitches = response.data.data.map((pitch) => ({
        ...pitch,
        facilities:
          typeof pitch.facilities === "string"
            ? JSON.parse(pitch.facilities).map((f) =>
                f.toLowerCase().replace(/\s+/g, "_")
              )
            : pitch.facilities,
        photos: Array.isArray(pitch.photos)
          ? pitch.photos
          : pitch.photo
          ? [pitch.photo]
          : [],
      }));
      setPitches(normalizedPitches);
    } catch (error) {
      console.error("Error fetching pitches:", error);
      setPitches([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPitches();
  }, [fetchPitches]);

  return (
    <PitchesContext.Provider
      value={{
        pitches,
        loading,
        availablePitchesCount,
        reservedPitchesCount,
      }}
    >
      {children}
    </PitchesContext.Provider>
  );
};
