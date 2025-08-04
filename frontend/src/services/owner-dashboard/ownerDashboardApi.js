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
};

export default ownerDashboardApi;
