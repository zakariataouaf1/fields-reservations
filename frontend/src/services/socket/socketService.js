// src/services/socket/socketService.js
import { io } from "socket.io-client";

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect(token) {
    if (this.socket) {
      this.disconnect();
    }

    const socketUrl =
      import.meta.env.VITE_SOCKET_URL || "http://localhost:3001";
    console.log("Connecting to Socket.IO server at:", socketUrl); // Debug log

    this.socket = io(socketUrl, {
      auth: {
        token: token,
      },
      transports: ["websocket"],
    });

    this.socket.on("connect", () => {
      console.log("Connected to Socket.IO server");
      this.isConnected = true;
    });

    this.socket.on("disconnect", () => {
      console.log("Disconnected from Socket.IO server");
      this.isConnected = false;
    });

    this.socket.on("error", (error) => {
      console.error("Socket.IO error:", error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Match-specific methods
  joinMatchRoom(matchId) {
    if (this.socket) {
      this.socket.emit("join_match_room", { matchId });
    }
  }

  leaveMatchRoom(matchId) {
    if (this.socket) {
      this.socket.emit("leave_match_room", { matchId });
    }
  }

  joinMatch(matchId, team = null) {
    if (this.socket) {
      this.socket.emit("join_match", { matchId, team });
    }
  }

  leaveMatch(matchId) {
    if (this.socket) {
      this.socket.emit("leave_match", { matchId });
    }
  }

  assignTeam(matchId, playerId, team) {
    if (this.socket) {
      this.socket.emit("assign_team", { matchId, playerId, team });
    }
  }

  kickPlayer(matchId, playerId) {
    if (this.socket) {
      this.socket.emit("kick_player", { matchId, playerId });
    }
  }

  startMatch(matchId) {
    if (this.socket) {
      this.socket.emit("start_match", { matchId });
    }
  }

  updateMatchSettings(matchId, settings) {
    if (this.socket) {
      this.socket.emit("update_match_settings", { matchId, settings });
    }
  }

  // Event listeners
  onPlayerJoined(callback) {
    if (this.socket) {
      this.socket.on("player_joined", callback);
    }
  }

  onPlayerLeft(callback) {
    if (this.socket) {
      this.socket.on("player_left", callback);
    }
  }

  onTeamAssigned(callback) {
    if (this.socket) {
      this.socket.on("team_assigned", callback);
    }
  }

  onPlayerKicked(callback) {
    if (this.socket) {
      this.socket.on("player_kicked", callback);
    }
  }

  onMatchStarted(callback) {
    if (this.socket) {
      this.socket.on("match_started", callback);
    }
  }

  onMatchUpdated(callback) {
    if (this.socket) {
      this.socket.on("match_updated", callback);
    }
  }

  onMatchSettingsUpdated(callback) {
    if (this.socket) {
      this.socket.on("match_settings_updated", callback);
    }
  }

  // Clean up listeners
  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

export default new SocketService();
