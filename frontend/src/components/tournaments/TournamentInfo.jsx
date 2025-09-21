import React from "react";
import { useTournament } from "../../context/TournamentContext";
import { LoaderCircle } from "lucide-react";

const TournamentInfo = () => {
  const { tournament, loading, error } = useTournament();

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#007A55]" />
        <span className="ml-2 text-gray-700">Loading tournament info...</span>
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="p-6 text-center text-red-600">
        Error: {error || "Failed to load tournament info"}
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6" style={{ color: "#007A55" }}>
        General Info
      </h2>

      {/* General Section */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">
          Welcome to {tournament.name}
        </h3>
        <p className="text-gray-700 mb-4">
          Get ready for {tournament.name}, the ultimate soccer showdown in{" "}
          {tournament.city}!
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-2">Prize Pool</h4>
            <p>TBD</p>
          </div>
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-2">Max Teams</h4>
            <p>{tournament.max_teams}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-2">Max Players per Team</h4>
            <p>{tournament.team_size}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-2">City</h4>
            <p>{tournament.city}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-2">Status</h4>
            <p>
              {tournament.status.charAt(0).toUpperCase() +
                tournament.status.slice(1)}
            </p>
          </div>
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="font-semibold mb-2">Registered Teams</h4>
            <p>
              {tournament.current_teams}/{tournament.max_teams}
            </p>
          </div>
        </div>
      </section>

      {/* How to Register */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">
          How to Register
        </h3>
        <p className="text-gray-700">
          To register, contact the pitch owner directly. We considered allowing
          players to create teams themselves, but this could lead to issues such
          as multiple team creations, potential conflicts, and more.
        </p>
      </section>

      {/* Tournament Format */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">
          Tournament Format
        </h3>
        <p className="text-gray-700">
          {tournament.has_group_stage
            ? "This tournament features a Group Stage followed by a Single Elimination bracket."
            : "This tournament follows a Single Elimination Bracket format."}
        </p>
      </section>

      {/* Seeding */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-gray-800">Seeding</h3>
        <p className="text-gray-700">
          {tournament.has_group_stage
            ? "In the Group Stage, teams are divided into balanced groups based on rankings. In the Single Elimination phase, higher-ranked teams face lower-ranked teams."
            : "In the Single Elimination bracket, higher-ranked teams face lower-ranked teams to ensure competitive matchups."}
        </p>
      </section>
    </div>
  );
};

export default TournamentInfo;
