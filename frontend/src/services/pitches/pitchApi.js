import { axiosClient } from "../../api/axiosClient";

const pitchApi = {
  getAllPitches: async () => {
    return await axiosClient.get("/pitches");
  },
  getPitch: async (id, date) => {
    const url = date ? `/pitch/${id}?date=${date}` : `/pitch/${id}`;
    return await axiosClient.get(url);
  },
};

export default pitchApi;
