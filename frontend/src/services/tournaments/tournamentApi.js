import { axiosClient } from "../../api/axiosClient";

const tournamentApi = {
  getUpcomingTournaments: async () => {
    return await axiosClient.get("/tournaments");
  },
  getActiveTournaments: async () => {
    return await axiosClient.get("/tournaments/active");
  },
  getFinishedTournaments: async () => {
    return await axiosClient.get("/tournaments/finished");
  },
  getTournamentById: async (id) => {
    return await axiosClient.get(`/tournaments/${id}`);
  },
  getPublicEliminationStageData: async (tournamentId) => {
    return await axiosClient.get(`/tournaments/${tournamentId}/brackets`);
  },
  getPublicGroupStageData: async (tournamentId) => {
    return await axiosClient.get(`/tournaments/${tournamentId}/groups`);
  },
};

export default tournamentApi;
