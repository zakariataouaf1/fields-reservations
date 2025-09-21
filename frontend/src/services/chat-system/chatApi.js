import { axiosClient } from "../../api/axiosClient";

const chatApi = {
  getConversations: async () => {
    return await axiosClient.get(`/conversations`);
  },
  startConversation: async (recipientId) => {
    return await axiosClient.post(`/conversations/start`, {
      recipient_id: recipientId,
    });
  },
  sendMessage: async (conversationId, message) => {
    return await axiosClient.post(`/conversations/${conversationId}/messages`, {
      message,
    });
  },
  getMessages: async (conversationId) => {
    return await axiosClient.get(`/conversations/${conversationId}/messages`);
  },
};

export default chatApi;
