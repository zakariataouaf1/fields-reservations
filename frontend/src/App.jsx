import { useState } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import "./index.css";
import { useAuth } from "./context/authContext";
import { Spinner } from "./components/ui/spinner";
import { MatchesProvider } from "./context/MatchesContext";
import { PitchesProvider } from "./context/PitchesContext";
import { MatchLobbyProvider } from "./context/MatchLobbyContext";
import { PlayerProfileProvider } from "./context/PlayerProfileContext";
import DashboardOverview from "./components/owner-dashboard/Overview";
import { OwnerDashboardProvider } from "./context/OwnerDashboardContext";
import { TournamentProvider } from "./context/TournamentContext";

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <Spinner size="large" />
      </div>
    );
  }
  return (
    <>
      <MatchesProvider>
        <PitchesProvider>
          <PlayerProfileProvider>
            <OwnerDashboardProvider>
              <RouterProvider router={router} />
            </OwnerDashboardProvider>
          </PlayerProfileProvider>
        </PitchesProvider>
      </MatchesProvider>
    </>
  );
}

export default App;
