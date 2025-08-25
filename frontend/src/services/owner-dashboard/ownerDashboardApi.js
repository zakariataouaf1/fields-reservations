import { axiosClient } from "../../api/axiosClient";

const ownerDashboardApi = {
  getOverview: async () => {
    return await axiosClient.get("/owner/dashboard");
  },
  updatePitch: async (pitchId, data) => {
    return await axiosClient.put(`/owner/dashboard/${pitchId}/update`, data);
  },
  storeMatchStats: async (matchId, data) => {
    return await axiosClient.post("/owner/dashboard/stats/store", {
      match_id: matchId,
      stats: data.stats,
      match_results: {
        team_a_score: data.team_a_score,
        team_b_score: data.team_b_score,
      },
    });
  },
  getTournamentDetails: async (tournamentId) => {
    return await axiosClient.get(
      `/owner/dashboard/tournaments/${tournamentId}`
    );
  },
  getAllTournaments: async () => {
    return await axiosClient.get("/owner/dashboard/tournaments");
  },
  storeTournament: async (data) => {
    return await axiosClient.post("/owner/dashboard/tournament/create", data);
  },
  getGroupStageData: async (tournamentId) => {
    return await axiosClient.get(
      `/owner/dashboard/group-stage/${tournamentId}`
    );
  },
  storeGroupStageData: async (data) => {
    return await axiosClient.post("/owner/dashboard/group-stage/store", data);
  },
  generateBrackets: async (tournamentId) => {
    return await axiosClient.post("/owner/dashboard/generate-brackets", {
      tournament_id: tournamentId,
    });
  },
  getEliminationStageData: async (tournamentId) => {
    return await axiosClient.get(
      `/owner/dashboard/elimination-stage/${tournamentId}`
    );
  },
  storeEliminationMatchStats: async (matchId, data) => {
    return await axiosClient.post("/owner/dashboard/elimination-stats/store", {
      match_id: matchId,
      team_a_score: data.team_a_score,
      team_b_score: data.team_b_score,
    });
  },
  generateNextEliminationRound: async (tournamentId) => {
    return await axiosClient.post(
      `/owner/dashboard/elimination-round/next/${tournamentId}`
    );
  },
  resetEliminationRound: async (tournamentId, roundId) => {
    return await axiosClient.post(
      `/owner/dashboard/elimination-round/reset/${tournamentId}/${roundId}`
    );
  },
  getTournamentWinner(tournamentId) {
    return axiosClient.get(
      `/owner/dashboard/tournament-winner/${tournamentId}`
    );
  },

  getTournamentPlayers: async (tournamentId, params = {}) => {
    return await axiosClient.get(
      `/owner/dashboard/tournament-players/${tournamentId}`,
      { params }
    );
  },
  storePlayerStats: async (data) => {
    return await axiosClient.post(
      "/owner/dashboard/tournament-player-stats/store",
      data
    );
  },
  getTournamentTeamsAndPlayers: async (tournamentId) => {
    return await axiosClient.get(
      `/owner/dashboard/tournament-teams-players/${tournamentId}`
    );
  },
  storeTournamentTeamsAndPlayers: async (data) => {
    return await axiosClient.post(
      "/owner/dashboard/tournament-teams-players/store",
      data
    );
  },
  removePlayerFromTeam: async (data) => {
    return axiosClient.post("/owner/dashboard/remove-player-from-team", data);
  },
};

export default ownerDashboardApi;
