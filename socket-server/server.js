const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const axios = require("axios");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("User Connected", socket.id);

  // Join match lobby room
  socket.on("join_lobby", (matchId) => {
    socket.join(`match_${matchId}`);
    console.log(`User ${socket.id} joined match ${matchId} lobby`);
  });

  // Handle player joining a team
  socket.on("join_team", async (data) => {
    console.log("Received join_team event:", data);

    try {
      const { matchId, playerId, team } = data;

      console.log(
        `Making API call to: http://localhost:8000/api/matches/${matchId}/join`
      );
      console.log("Request data:", { player_id: playerId, team: team });

      // Make API call to Laravel backend
      const response = await axios.post(
        `http://localhost:8000/api/matches/${matchId}/join`,
        {
          player_id: playerId,
          team: team,
        }
      );

      console.log("API Response:", response.data);

      if (response.data.success) {
        console.log("Emitting team_updated to room:", `match_${matchId}`);
        // Emit to all users in the match lobby
        io.to(`match_${matchId}`).emit("team_updated", {
          match: response.data.match,
          action: "player_joined",
          player_id: playerId,
          team: team,
        });
      } else {
        console.log("API returned error:", response.data.message);
        // Send error back to the specific user
        socket.emit("join_team_error", {
          message: response.data.message,
        });
      }
    } catch (error) {
      console.error(
        "Error joining team:",
        error.response?.data || error.message
      );
      socket.emit("join_team_error", {
        message: "Failed to join team. Please try again.",
      });
    }
  });

  socket.on("leave_team", async (data) => {
    try {
      const { matchId, playerId, team } = data;

      const response = await axios.post(
        `http://localhost:8000/api/matches/${matchId}/leave`,
        {
          player_id: playerId,
          team: team,
        }
      );

      console.log("API Response:", response.data);

      if (response.data.success) {
        console.log("Emitting team_updated to room:", `match_${matchId}`);
        // Emit to all users in the match lobby
        io.to(`match_${matchId}`).emit("team_updated", {
          match: response.data.match,
          action: "player_left",
          player_id: playerId,
          team: team,
        });
      } else {
        console.log("API returned error:", response.data.message);
        socket.emit("leave_team_error", {
          message: response.data.message,
        });
      }
    } catch (error) {
      console.error(
        "Error leaving team:",
        error.response?.data || error.message
      );
      socket.emit("leave_team_error", {
        message: "Failed to leave team. Please try again.",
      });
    }
  });

  // Handle sending messages
  socket.on("send_message", async (data) => {
    console.log("Received send_message event:", data);

    try {
      const { matchId, message } = data;

      console.log(
        `Making API call to: http://localhost:8000/api/matches/${matchId}/messages`
      );
      console.log("Request data:", {
        user_id: message.senderId,
        message: message.text,
        sender_name: message.sender,
        avatar: message.avatar,
      });

      // Make API call to Laravel backend to save message
      const response = await axios.post(
        `http://localhost:8000/api/matches/${matchId}/messages`,
        {
          user_id: message.senderId,
          message: message.text,
          sender_name: message.sender,
          avatar: message.avatar,
        }
      );

      console.log("Message API Response:", response.data);

      if (response.data.success) {
        console.log("Emitting new_message to room:", `match_${matchId}`);

        // Create the message object with database ID
        const savedMessage = {
          id: response.data.message.id,
          text: response.data.message.message,
          sender: response.data.message.sender_name,
          senderId: response.data.message.user_id,
          timestamp: response.data.message.created_at,
          avatar: response.data.message.avatar,
        };

        // Emit to all users in the match lobby (including sender)
        io.to(`match_${matchId}`).emit("new_message", {
          message: savedMessage,
          matchId: matchId,
        });
      } else {
        console.log("Message API returned error:", response.data.message);
        // Send error back to the specific user
        socket.emit("send_message_error", {
          message: response.data.message,
        });
      }
    } catch (error) {
      console.error(
        "Error sending message:",
        error.response?.data || error.message
      );
      socket.emit("send_message_error", {
        message: "Failed to send message. Please try again.",
      });
    }
  });

  // Handle loading messages when joining lobby
  socket.on("load_messages", async (data) => {
    console.log("Received load_messages event:", data);

    try {
      const { matchId } = data;

      console.log(
        `Making API call to: http://localhost:8000/api/matches/${matchId}/messages`
      );

      // Make API call to Laravel backend to get messages
      const response = await axios.get(
        `http://localhost:8000/api/matches/${matchId}/messages`
      );

      console.log("Load Messages API Response:", response.data);

      if (response.data.success) {
        // Format messages for frontend
        const formattedMessages = response.data.messages.map((msg) => ({
          id: msg.id,
          text: msg.message,
          sender: msg.sender_name,
          senderId: msg.user_id,
          timestamp: msg.created_at,
          avatar: msg.avatar,
        }));

        // Send messages only to the requesting user
        socket.emit("messages_loaded", {
          messages: formattedMessages,
          matchId: matchId,
        });
      } else {
        console.log("Load Messages API returned error:", response.data.message);
        socket.emit("load_messages_error", {
          message: response.data.message,
        });
      }
    } catch (error) {
      console.error(
        "Error loading messages:",
        error.response?.data || error.message
      );
      socket.emit("load_messages_error", {
        message: "Failed to load messages. Please try again.",
      });
    }
  });

  // Leave match lobby when disconnecting
  socket.on("leave_lobby", (matchId) => {
    socket.leave(`match_${matchId}`);
    console.log(`User ${socket.id} left match ${matchId} lobby`);
  });

  socket.on("update_match_settings", async (data) => {
    console.log("Received update_match_settings event:", data);

    try {
      const { matchId, settings } = data;
      console.log("DATA:", data);

      // Validate settings
      if (!settings.teamASlots || !settings.teamBSlots) {
        throw new Error("teamASlots and teamBSlots are required");
      }
      if (
        !Number.isInteger(settings.teamASlots) ||
        !Number.isInteger(settings.teamBSlots)
      ) {
        throw new Error("teamASlots and teamBSlots must be integers");
      }

      // Construct custom_size
      const custom_size = `${settings.teamASlots}v${settings.teamBSlots}`;

      console.log(
        `Making API call to: http://localhost:8000/api/matches/${matchId}/settings/update`,
        {
          visibility: settings.isPrivate ? "private" : "public",
          password: settings.password,
          custom_size,
        }
      );

      // Make API call to Laravel backend
      const response = await axios.put(
        `http://localhost:8000/api/matches/${matchId}/settings/update`,
        {
          visibility: settings.isPrivate ? "private" : "public",
          password: settings.password,
          custom_size,
        }
      );

      console.log("Settings API Response:", response.data);

      if (response.data.success) {
        // Parse custom_size (e.g., "5v5") into teamASize and teamBSize
        const [teamASize, teamBSize] = response.data.match.custom_size
          .split("v")
          .map(Number);

        console.log(
          "Emitting match_settings_updated to room:",
          `match_${matchId}`,
          { teamASize, teamBSize }
        );

        // Emit to all users in the match lobby
        io.to(`match_${matchId}`).emit("match_settings_updated", {
          settings: {
            visibility: response.data.match.visibility,
            password: response.data.match.password,
            teamASize,
            teamBSize,
          },
          match: response.data.match,
        });
      } else {
        console.log("Settings API returned error:", response.data.message);
        socket.emit("settings_update_error", {
          message: response.data.message,
          errors: response.data.errors || {},
        });
      }
    } catch (error) {
      console.error(
        "Error updating match settings:",
        error.response?.data || error.message
      );
      socket.emit("settings_update_error", {
        message:
          error.response?.data?.message ||
          error.message ||
          "Failed to update match settings. Please try again.",
        errors: error.response?.data?.errors || {},
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });

  socket.on("join_conversation", async (data) => {
    const { conversationId, userId } = data;
    console.log(
      `DEBUG: join_conversation received: userId=${userId}, conversationId=${conversationId}, socketId=${socket.id}`
    );

    if (!conversationId || !userId) {
      console.error(
        `DEBUG: Invalid join_conversation data: ${JSON.stringify(data)}`
      );
      socket.emit("join_conversation_error", {
        message: "Invalid conversationId or userId",
      });
      return;
    }

    try {
      socket.join(`conversation_${conversationId}`);
      console.log(
        `DEBUG: User ${userId} joined conversation_${conversationId}`
      );
      console.log(
        `DEBUG: Rooms for socket ${socket.id}:`,
        Array.from(socket.rooms)
      );

      const response = await axios.post(
        "http://localhost:8000/api/update-last-seen",
        {
          user_id: userId,
          conversation_id: conversationId,
          last_seen_at: new Date().toISOString(),
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      console.log(
        `DEBUG: update-last-seen API response for user ${userId} in conversation ${conversationId}:`,
        response.data
      );

      io.to(`conversation_${conversationId}`).emit("user_status_update", {
        conversationId,
        userId,
        status: "Online",
      });
    } catch (error) {
      console.error(
        `DEBUG: Error in join_conversation for user ${userId} in conversation ${conversationId}:`,
        error.response?.data || error.message
      );
      socket.emit("join_conversation_error", {
        message: "Failed to join conversation",
      });
    }
  });

  socket.on("send_conversation_message", async (data) => {
    const { conversationId, userId, message } = data;
    console.log(
      `DEBUG: send_conversation_message received: userId=${userId}, conversationId=${conversationId}, message=${JSON.stringify(
        message
      )}`
    );

    if (!conversationId || !userId || !message || !message.id) {
      console.error(
        `DEBUG: Invalid send_conversation_message data: ${JSON.stringify(data)}`
      );
      socket.emit("send_conversation_message_error", {
        message: "Invalid message data",
      });
      return;
    }

    try {
      console.log(
        `DEBUG: Broadcasting new_conversation_message to conversation_${conversationId}`
      );
      io.to(`conversation_${conversationId}`).emit("new_conversation_message", {
        conversationId,
        userId,
        message,
      });
      console.log(
        `DEBUG: Broadcasted new_conversation_message to conversation_${conversationId}, messageId=${message.id}`
      );
    } catch (error) {
      console.error(
        `DEBUG: Error in send_conversation_message for user ${userId} in conversation ${conversationId}:`,
        error.message
      );
      socket.emit("send_conversation_message_error", {
        message: "Failed to send message",
      });
    }
  });

  socket.on("leave_conversation", async (data) => {
    const { conversationId, userId } = data;
    console.log(`leave_conversation received:`, data);

    if (!conversationId || !userId) {
      socket.emit("leave_conversation_error", {
        message: "Invalid conversationId or userId",
      });
      return;
    }

    try {
      socket.leave(`conversation_${conversationId}`);
      console.log(`User ${userId} left conversation ${conversationId}`);

      // Update last_seen_at to null
      const response = await axios.post(
        "http://localhost:8000/api/update-last-seen",
        {
          user_id: userId,
          conversation_id: conversationId,
          last_seen_at: null,
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      console.log("update-last-seen API response:", response.data);

      // Notify other users in the conversation
      socket.to(`conversation_${conversationId}`).emit("user_status_update", {
        conversationId,
        userId,
        status: "Offline",
      });
    } catch (error) {
      console.error(
        "Error in leave_conversation:",
        error.response?.data || error.message
      );
      socket.emit("leave_conversation_error", {
        message: "Failed to leave conversation",
      });
    }
  });

  socket.on("disconnect_conversation", async (data) => {
    const { conversationId, userId } = data;
    console.log(`disconnect_conversation received:`, data);

    if (!conversationId || !userId) {
      socket.emit("disconnect_conversation_error", {
        message: "Invalid conversationId or userId",
      });
      return;
    }

    try {
      socket.leave(`conversation_${conversationId}`);
      console.log(
        `User ${userId} disconnected from conversation ${conversationId}`
      );

      // Update last_seen_at to null
      const response = await axios.post(
        "http://localhost:8000/api/update-last-seen",
        {
          user_id: userId,
          conversation_id: conversationId,
          last_seen_at: null,
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      console.log(
        `update-last-seen API response for disconnect_conversation user ${userId} in conversation ${conversationId}:`,
        response.data
      );

      // Notify other users in the conversation
      io.to(`conversation_${conversationId}`).emit("user_status_update", {
        conversationId,
        userId,
        status: "Offline",
      });
    } catch (error) {
      console.error(
        `Error in disconnect_conversation for user ${userId} in conversation ${conversationId}:`,
        error.response?.data || error.message
      );
      socket.emit("disconnect_conversation_error", {
        message: "Failed to disconnect from conversation",
      });
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
