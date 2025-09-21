import React, { createContext, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import tournamentApi from "../services/tournaments/tournamentApi";

export const TournamentContext = createContext();

export const TournamentProvider = ({ children }) => {
  const { tournamentId } = useParams();
  console.log("Provider - tournamentId:", tournamentId); // Debug line

  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!tournamentId) {
      console.log("No tournamentId found, skipping fetch");
      setError("No tournament ID provided");
      setLoading(false);
      return;
    }

    const fetchTournament = async () => {
      try {
        console.log("Fetching tournament with ID:", tournamentId);
        setLoading(true);
        setError(null);

        const response = await tournamentApi.getTournamentById(tournamentId);
        console.log("API Response:", response);

        const tournamentData = {
          ...response.data.data,
          image: response.data.data.tournament_image,
        };

        console.log("Setting tournament data:", tournamentData);
        setTournament(tournamentData);
        setLoading(false);
      } catch (error) {
        console.error("API Error:", error);
        setError(
          error.response?.data?.message || "Failed to load tournament details"
        );
        setLoading(false);
      }
    };

    fetchTournament();
  }, [tournamentId]);

  return (
    <TournamentContext.Provider
      value={{ tournament, loading, error, tournamentId }}
    >
      {children}
    </TournamentContext.Provider>
  );
};

export const useTournament = () => {
  const context = React.useContext(TournamentContext);

  if (context === undefined) {
    throw new Error("useTournament must be used within a TournamentProvider");
  }

  return context;
};
