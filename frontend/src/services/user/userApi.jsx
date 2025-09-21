import { axiosClient } from "../../api/axiosClient";

const UserApi = {
  register: async (userData) => {
    return await axiosClient.post("/register", userData);
  },
  login: async (email, password) => {
    return await axiosClient.post("/login", { email, password });
  },
  logout: async () => {
    return await axiosClient.post("/logout");
  },
  getUser: async () => {
    return await axiosClient.get("/user");
  },
  isHost: async (matchId, userId) => {
    return await axiosClient.get(`/matches/${matchId}/is-host/${userId}`);
  },
  getPlayerOverview: async (userName) => {
    return await axiosClient.get(`/players/${userName}`);
  },
  postReviewPlayer: async (reviewData) => {
    return await axiosClient.post(`/players/review/post`, reviewData);
  },
  deleteReviewPlayer: async (reviewId, userId) => {
    return await axiosClient.delete(`/players/review/delete/${reviewId}`, {
      data: {
        user_id: userId,
      },
    });
  },

  updateReviewPlayer: async (updateData) => {
    return axiosClient.put(`/players/review/update/${updateData.review_id}`, {
      user_id: updateData.user_id,
      rating: updateData.rating,
      comment: updateData.comment,
    });
  },
};

export default UserApi;
