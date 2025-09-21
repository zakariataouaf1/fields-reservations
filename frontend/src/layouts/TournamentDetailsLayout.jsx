import React from "react";
import { Outlet, NavLink, useParams } from "react-router-dom";
import { Calendar, Trophy, Users, MapPin, Flag, Group } from "lucide-react";
import {
  TournamentProvider,
  useTournament,
} from "../context/TournamentContext";
import { LoaderCircle } from "lucide-react";

const TournamentDetailsLayout = () => {
  const { tournamentId } = useParams();

  return (
    <TournamentProvider>
      <TournamentDetailsContent tournamentId={tournamentId} />
    </TournamentProvider>
  );
};

const TournamentDetailsContent = ({ tournamentId }) => {
  const { tournament, loading, error } = useTournament();

  const formatDate = (dateString) => {
    console.log("formatDate Input:", { dateString, type: typeof dateString });
    if (!dateString || typeof dateString !== "string") {
      console.log("formatDate: Returning TBD due to invalid input");
      return "TBD";
    }
    const date = new Date(dateString);
    console.log("formatDate Parsed:", {
      date,
      isValid: !isNaN(date.getTime()),
    });
    if (isNaN(date.getTime())) {
      console.log("formatDate: Invalid Date");
      return "Invalid Date";
    }
    return date.toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const menuItems = [
    {
      name: "General Info",
      path: `/tournaments/${tournamentId}`,
      icon: Trophy,
    },
    {
      name: "Rules",
      path: `/tournaments/${tournamentId}/rules`,
      icon: Calendar,
    },
    {
      name: "Teams",
      path: `/tournaments/${tournamentId}/teams`,
      icon: Users,
    },
    {
      name: "Groups",
      path: `/tournaments/${tournamentId}/groups`,
      icon: Group,
    },
    {
      name: "Bracket",
      path: `/tournaments/${tournamentId}/bracket`,
      icon: Flag,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {loading ? (
        <div className="flex items-center justify-center text-emerald-600 min-h-screen">
          <div className="flex flex-col items-center">
            <LoaderCircle className="h-10 w-10 animate-spin" />
            <span className="mt-2 text-lg">Loading tournament details...</span>
          </div>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center text-gray-500 min-h-screen">
          <div className="text-center">
            <div className="text-red-600 mb-4">Error: {error}</div>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#007A55] text-white px-4 py-2 rounded-lg hover:bg-emerald-700"
            >
              Retry
            </button>
          </div>
        </div>
      ) : !tournament ? (
        <div className="flex items-center justify-center text-gray-500 min-h-screen">
          <div className="text-center">
            <div className="text-red-600 mb-4">
              Error: Tournament data not loaded
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#007A55] text-white px-4 py-2 rounded-lg hover:bg-emerald-700"
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Banner */}
          <div className="relative">
            <img
              src={`http://localhost:8000/storage/${
                tournament.tournament_image || "default.jpg"
              }`}
              alt={tournament.name}
              className="w-full h-64 object-cover rounded-t"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <h1 className="text-5xl font-bold mb-4">{tournament.name}</h1>
                <p className="text-xl">
                  Prize Pool: $
                  {tournament.entry_fee
                    ? tournament.entry_fee * tournament.max_teams
                    : "TBD"}
                </p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="py-8" style={{ backgroundColor: "#007A55" }}>
            <div className="container mx-auto flex justify-around text-white">
              <div className="text-center">
                <p className="font-bold text-lg mb-2">Sign Up</p>
                <p className="text-sm opacity-90">
                  {formatDate(tournament.registration_start)}
                </p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg mb-2">Registration End</p>
                <p className="text-sm opacity-90">
                  {formatDate(tournament.registration_end)}
                </p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg mb-2">Tournament Start</p>
                <p className="text-sm opacity-90">
                  {formatDate(tournament.tournament_start)}
                </p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg mb-2">Finished</p>
                <p className="text-sm opacity-90">
                  {formatDate(tournament.tournament_end)}
                </p>
              </div>
            </div>
          </div>

          {/* Menu + Outlet */}
          <div className="container mx-auto py-8 flex">
            {/* Sidebar Menu */}
            <div className="w-1/4 pr-6">
              <ul className="space-y-3">
                {menuItems.map(({ name, path, icon: Icon }) => (
                  <li key={name}>
                    <NavLink
                      to={path}
                      end={name === "General Info"}
                      className={({ isActive }) =>
                        `w-full text-left py-3 px-4 rounded-lg flex items-center space-x-3 ${
                          isActive
                            ? "bg-[#007A55] text-white"
                            : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                        }`
                      }
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dynamic Content */}
            <div className="w-3/4 p-6 bg-gray-100 rounded-lg">
              <Outlet context={{ tournament }} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TournamentDetailsLayout;
