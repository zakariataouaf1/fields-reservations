import React from "react";
import { useTournament } from "../../context/TournamentContext";

export default function TournamentTeams() {
  const { tournament, loading, error } = useTournament();
  const teams = tournament?.teams || [];

  if (loading) {
    return (
      <div className="p-3">
        <p className="mb-4 text-gray-700">Loading teams...</p>
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="p-3">
        <p className="mb-4 text-red-600">
          Error: {error || "Failed to load team data"}
        </p>
      </div>
    );
  }

  return (
    <div className="p-3">
      <p className="mb-4">
        Currently registered teams ({tournament.current_teams}/
        {tournament.max_teams} slots filled):
      </p>
      <div className="space-y-2">
        {teams.length === 0 ? (
          <p className="text-gray-700">No teams registered yet.</p>
        ) : (
          teams.map((team, index) => (
            <div
              key={index}
              className="flex items-center p-3 bg-white rounded-lg"
            >
              <div
                className="w-8 h-8 rounded-full mr-3 flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: "#007A55" }}
              >
                {team.team_name.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 flex justify-between items-center">
                <span className="font-semibold">{team.team_name}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
