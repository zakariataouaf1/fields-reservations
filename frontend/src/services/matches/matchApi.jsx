import { axiosClient } from "../../api/axiosClient";

const MatchApi = {
  getOpenMatches: async () => {
    return await axiosClient.get("/matches");
  },

  getFinishedMatches: async () => {
    return await axiosClient.get("/matches/finished");
  },

  getMatchDetails: async (matchId) => {
    return await axiosClient.get(`/matches/${matchId}`);
  },

  joinMatch: async (matchId, team = null) => {
    return await axiosClient.post(`/matches/${matchId}/join`, { team });
  },

  leaveMatch: async (matchId) => {
    return await axiosClient.post(`/matches/${matchId}/leave`);
  },

  assignTeam: async (matchId, playerId, team) => {
    return await axiosClient.post(`/matches/${matchId}/assign-team`, {
      playerId,
      team,
    });
  },

  kickPlayer: async (matchId, playerId) => {
    return await axiosClient.post(`/matches/${matchId}/kick`, { playerId });
  },

  startMatch: async (matchId) => {
    return await axiosClient.post(`/matches/${matchId}/start`);
  },

  updateMatchSettings: async (matchId, settings) => {
    return await axiosClient.put(`/matches/${matchId}/settings`, settings);
  },

  createMatch: async (matchData) => {
    return await axiosClient.post("/matches", matchData);
  },

  getMatchStats: async (matchId) => {
    return await axiosClient.get(`/matches/${matchId}/stats`);
  },

  // You can add more functions later, like:
  // createMatch: async (matchData) => await axiosClient.post("/matches", matchData),
  // getMatchById: async (id) => await axiosClient.get(`/matches/${id}`),
};

export default MatchApi;
