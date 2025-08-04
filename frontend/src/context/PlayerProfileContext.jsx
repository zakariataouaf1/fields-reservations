import React, { createContext, useContext, useState, useCallback } from "react";
import UserApi from "../services/user/userApi"; // Adjust the path to where UserApi is located
import { useParams } from "react-router-dom";

// Create the context
const PlayerProfileContext = createContext();

export const PlayerProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null); // Store player overview data
  const [loading, setLoading] = useState(false); // Track loading state
  const [error, setError] = useState(null); // Track errors
  // Function to fetch player overview by username
  const fetchPlayerOverview = useCallback(async (userName) => {
    setLoading(true);
    setError(null);
    try {
      const response = await UserApi.getPlayerOverview(userName);
      setProfile(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch player profile");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Function to clear the profile data (optional, e.g., for resetting)
  const clearProfile = useCallback(() => {
    setProfile(null);
    setError(null);
  }, []);

  return (
    <PlayerProfileContext.Provider
      value={{
        profile,
        loading,
        error,
        fetchPlayerOverview,
        clearProfile,
      }}
    >
      {children}
    </PlayerProfileContext.Provider>
  );
};

// Custom hook to use the context
export const usePlayerProfile = () => {
  const context = useContext(PlayerProfileContext);
  if (!context) {
    throw new Error(
      "usePlayerProfile must be used within a PlayerProfileProvider"
    );
  }
  return context;
};
