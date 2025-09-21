import React from "react";
import { createBrowserRouter } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Players from "../pages/Players";
import Layout from "../layouts/Layout";
import PlayerLayout from "../layouts/PlayerLayout";
import GuestLayout from "../layouts/GuestLayout";
import UserLogin from "../components/login/UserLogin";
import ListMatches from "../components/matches/ListMatches";
import Matches from "../components/matches/Matches";
import FinishedMatches from "../components/matches/FinishedMatches";
import Pitches from "../components/pitches/Pitches";
import Pitch from "../components/pitches/Pitch";
import MatchLobby from "../components/matches/MatchLobby";
import PlayerProfileLayout from "../components/player/PlayerProfileLayout";
import PlayerOverview from "../components/player/PlayerOverview";
import PlayerMatches from "../components/player/PlayerMatches";
import PlayerStats from "../components/player/PlayerStats";
import PlayerAchievements from "../components/player/PlayerAchievements";
import PlayerReviews from "../components/player/PlayerReviews";
import Home from "../components/home/Home";
import MatchStats from "../components/matches/MatchStats";
import OwnerLayout from "../layouts/OwnerLayout";
import DashboardOverview from "../components/owner-dashboard/Overview";
import Overview from "../components/owner-dashboard/Overview";
import OwnerPitches from "../components/owner-dashboard/OwnerPitches";
import PitchSettings from "../components/owner-dashboard/PitchSettings";
import UpcomingMatches from "../components/owner-dashboard/UpcomingMatches";
import CompletedMatches from "../components/owner-dashboard/CompletedMatches";
import PendingMatches from "../components/owner-dashboard/PendingMatches";
import CreateTournament from "../components/owner-dashboard/CreateTournament";
import GroupStage from "../components/owner-dashboard/GroupStage";
import StorePlayersData from "../components/owner-dashboard/PlayerTournamentStats";
import TournamentDataLayout from "../layouts/TournamentDataLayout";
import EliminationStage from "../components/owner-dashboard/EliminationStage";
import TournamentWinner from "../components/owner-dashboard/TournamentWinner";
import PlayerTournamentStats from "../components/owner-dashboard/PlayerTournamentStats";
import TournamentsPage from "../components/owner-dashboard/TournamentsPage";
import AddTeamsTournament from "../components/owner-dashboard/AddTeamsTournament";
import UpcomingTournaments from "../components/tournaments/UpcomingTournaments";
import ActiveTournaments from "../components/tournaments/ActiveTournaments";
import CompletedTournaments from "../components/tournaments/CompletedTournaments";
import TournamentDetails from "../components/tournaments/TournamentDetails";
import TournamentDetailsLayout from "../layouts/TournamentDetailsLayout";
import TournamentInfo from "../components/tournaments/TournamentInfo";
import TournamentRules from "../components/tournaments/TournamentRules";
import TournamentTeams from "../components/tournaments/TournamentTeams";
import TournamentBracket from "../components/tournaments/TournamentBracket";
import TournamentGroupStage from "../components/tournaments/TournamentGroupStage";
import PayPalPaymentPage from "../components/pitches/PaypalPaiementPage";
import Chat from "../components/chat/Chat";
import RegistrationForm from "../components/register/RegistrationForm";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />, // public site layout (matches, pitches, news, players, login, register)
    children: [
      { index: true, element: <Home /> },
      { path: "/chat", element: <Chat /> },
      { path: "/chat/:recipientId", element: <Chat /> },
      { path: "/matches", element: <Matches /> },
      { path: "/matches/finished", element: <FinishedMatches /> },
      { path: "/pitches", element: <Pitches /> },
      { path: "/pitch/:id", element: <Pitch /> },
      { path: "/pitch/:id/payment", element: <PayPalPaymentPage /> },
      { path: "/matches/:matchId", element: <MatchLobby /> },
      { path: "/matches/:matchId/stats", element: <MatchStats /> },
      { path: "/tournaments", element: <UpcomingTournaments /> },
      { path: "/tournaments/active", element: <ActiveTournaments /> },
      { path: "/tournaments/finished", element: <CompletedTournaments /> },
      { path: "/tournaments/details", element: <TournamentDetails /> },
      {
        path: "/tournaments/:tournamentId",
        element: <TournamentDetailsLayout />,
        children: [
          { index: true, element: <TournamentInfo /> },
          { path: "rules", element: <TournamentRules /> },
          { path: "teams", element: <TournamentTeams /> },
          { path: "bracket", element: <TournamentBracket /> },
          { path: "groups", element: <TournamentGroupStage /> },
        ],
      },
      {
        path: "/players/:userName",
        element: <PlayerProfileLayout />,
        children: [
          { index: true, element: <PlayerOverview /> },
          { path: "matches", element: <PlayerMatches /> },
          { path: "stats", element: <PlayerStats /> },
          { path: "achievements", element: <PlayerAchievements /> },
          { path: "reviews", element: <PlayerReviews /> },
        ],
      },
      { path: "*", element: <p>Not found</p> },
    ],
  },
  {
    path: "/owner-dashboard",
    element: <OwnerLayout />,
    children: [
      { index: true, element: <Overview /> },
      { path: "/owner-dashboard/my-pitches", element: <OwnerPitches /> },
      {
        path: "/owner-dashboard/my-pitches/:pitchId",
        element: <PitchSettings />,
      },
      {
        path: "/owner-dashboard/upcoming-matches/",
        element: <UpcomingMatches />,
      },
      {
        path: "/owner-dashboard/completed-matches/",
        element: <CompletedMatches />,
      },
      {
        path: "/owner-dashboard/pending-matches/",
        element: <PendingMatches />,
      },
      {
        path: "/owner-dashboard/create-tournament/",
        element: <CreateTournament />,
      },
      {
        path: "/owner-dashboard/tournaments",
        element: <TournamentsPage />,
      },
      {
        path: "/owner-dashboard/tournaments/:tournamentId/add-teams",
        element: <AddTeamsTournament />,
      },
      {
        path: "/owner-dashboard/tournaments/:tournamentId",
        element: <TournamentDataLayout />,
        children: [
          { index: true, element: <GroupStage /> },
          { path: "elimination-stage", element: <EliminationStage /> },
          { path: "winner", element: <TournamentWinner /> },
          { path: "players-stats", element: <PlayerTournamentStats /> },
        ],
      },
      {
        path: "/owner-dashboard/tournaments/:tournamentId/players-stats-store/",
        element: <StorePlayersData />,
      },
    ],
  },

  {
    path: "/login",
    element: <GuestLayout />, //
    children: [{ index: true, element: <UserLogin /> }],
  },
  {
    path: "/register",
    element: <RegistrationForm />, //
  },
  /*   {
    path: "/admin",
    element: <AdminLayout />, // separate admin layout
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "users", element: <AdminUsers /> },
      // other admin routes here
    ],
  }, */
]);
