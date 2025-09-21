import React, { createContext, useContext, useState, useCallback } from "react";
import UserApi from "../services/user/userApi"; // Adjust the path to where UserApi is located
import { useParams } from "react-router-dom";

// Create the context
const PlayerProfileContext = createContext();

export const PlayerProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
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

export const usePlayerProfile = () => {
  const context = useContext(PlayerProfileContext);
  if (!context) {
    throw new Error(
      "usePlayerProfile must be used within a PlayerProfileProvider"
    );
  }
  return context;
};
