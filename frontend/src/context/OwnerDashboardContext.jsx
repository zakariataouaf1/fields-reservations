// contexts/OwnerDashboardContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import ownerDashboardApi from "../services/owner-dashboard/ownerDashboardApi";

const OwnerDashboardContext = createContext();

export const useOwnerDashboard = () => {
  const context = useContext(OwnerDashboardContext);
  if (!context) {
    throw new Error(
      "useOwnerDashboard must be used within an OwnerDashboardProvider"
    );
  }
  return context;
};

export const OwnerDashboardProvider = ({ children }) => {
  const [overviewData, setOverviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      const response = await ownerDashboardApi.getOverview();
      setOverviewData(response.data);
      console.log(response.data);
      setError(null);
    } catch (err) {
      setError("Failed to load overview data");
      console.error("Error fetching overview:", err);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchOverviewData();
  };

  useEffect(() => {
    fetchOverviewData();
  }, []);

  const value = {
    overviewData,
    loading,
    error,
    refreshData,
    getTotalRevenue: () => overviewData?.total_revenue || 0,
    getTotalMatches: () => overviewData?.total_matches || 0,
    getTotalMatchesThisMonth: () => overviewData?.current_month_matches || 0,
    getNumberPendingMatchesToStore: () => overviewData?.pendingMatches?.length,
    getOwnerPitches: () => overviewData?.owner_pitches,
    upcomingMatches: overviewData?.upcomingMatches,
    completedMatches: overviewData?.completedMatches,
    pendingMatches: overviewData?.pendingMatches,
  };

  return (
    <OwnerDashboardContext.Provider value={value}>
      {children}
    </OwnerDashboardContext.Provider>
  );
};
