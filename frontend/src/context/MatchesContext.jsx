import React, { createContext, useState, useEffect, useCallback } from "react";
import MatchApi from "../services/matches/matchApi";

export const MatchesContext = createContext();

export const MatchesProvider = ({ children }) => {
  const [openMatches, setOpenMatches] = useState([]);
  const [finishedMatches, setFinishedMatches] = useState([]);
  const [loading, setLoading] = useState({ open: true, finished: true });

  const fetchMatches = useCallback(async () => {
    try {
      if (openMatches.length === 0 && loading.open) {
        const openResponse = await MatchApi.getOpenMatches();
        setOpenMatches(openResponse.data.openMatches);
        setLoading((prev) => ({ ...prev, open: false }));
      }
      if (finishedMatches.length === 0 && loading.finished) {
        const finishedResponse = await MatchApi.getFinishedMatches();
        setFinishedMatches(finishedResponse.data.finishedMatches);
        setLoading((prev) => ({ ...prev, finished: false }));
      }
    } catch (error) {
      console.error("Error fetching matches:", error);
      setLoading((prev) => ({ ...prev, open: false, finished: false }));
    }
  }, [openMatches.length, finishedMatches.length, loading]);

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 10000);
    return () => clearInterval(interval);
  }, [fetchMatches]);

  const value = {
    openMatches,
    finishedMatches,
    openMatchesCount: openMatches.length,
    finishedMatchesCount: finishedMatches.length,
    loadingOpen: loading.open,
    loadingFinished: loading.finished,
  };

  return (
    <MatchesContext.Provider value={value}>{children}</MatchesContext.Provider>
  );
};
