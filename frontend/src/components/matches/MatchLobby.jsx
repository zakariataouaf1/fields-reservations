import React, { useEffect, useState } from "react";
import {
  Plus,
  Users,
  MapPin,
  Clock,
  Settings,
  LogOut,
  Crown,
  MessageCircle,
  Send,
  Info,
  Lock,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "../../context/authContext";
import { io } from "socket.io-client";
import { useNavigate, useParams } from "react-router-dom";
import MatchApi from "../../services/matches/matchApi";
const socket = io.connect("http://localhost:3001");

const MatchLobby = () => {
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [teamA, setTeamA] = useState([]);
  const [teamB, setTeamB] = useState([]);
  const [teamASlots, setTeamASlots] = useState(7);
  const [teamBSlots, setTeamBSlots] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordToJoin, setPasswordToJoin] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [settings, setSettings] = useState({
    isPrivate: false,
    password: "",
    teamASlots: 7,
    teamBSlots: 7,
  });
  const [inputErrors, setInputErrors] = useState({
    teamASlots: "",
    teamBSlots: "",
    password: "",
  });
  const [chatExpanded, setChatExpanded] = useState(false);

  const { user, getUser } = useAuth();
  const { matchId } = useParams();
  const isInTeamA = user && teamA.some((player) => player.id === user.id);
  const isInTeamB = user && teamB.some((player) => player.id === user.id);
  const isInTeam = isInTeamA || isInTeamB;

  const getMatch = async () => {
    try {
      const response = await MatchApi.getMatchDetails(matchId);
      const data = response.data.match;
      setMatch(data);
      console.log("this is the date ; ", data);

      // Set max players based on format
      const formatParts = data.format.split("v").map(Number);

      setTeamASlots(formatParts[0] || 7);
      setTeamBSlots(formatParts[1] || 7);
      setSettings({
        isPrivate: data.visibility === "private",
        password: data.password || "",
        teamASlots: formatParts[0] || 7,
        teamBSlots: formatParts[1] || 7,
      });
      // Populate teams from match data
      const newTeamA = data.players
        .filter((player) => player.team === "A")
        .map((player) => ({
          id: player.id,
          name: player.name,
          isHost: player.name === data.host,
          avatar: player.name.slice(0, 2).toUpperCase(),
        }));
      const newTeamB = data.players
        .filter((player) => player.team === "B")
        .map((player) => ({
          id: player.id,
          name: player.name,
          isHost: player.name === data.host,
          avatar: player.name.slice(0, 2).toUpperCase(),
        }));

      setTeamA(newTeamA);
      setTeamB(newTeamB);
    } catch (error) {
      console.log("Error fetching match details:", error);
      setError("Failed to load match details");
    }
  };

  const loadMessages = () => {
    if (!messagesLoaded) {
      socket.emit("load_messages", { matchId });
      setMessagesLoaded(true);
    }
  };

  useEffect(() => {
    getMatch();
    loadMessages();
    // Join the match lobby room
    socket.emit("join_lobby", matchId);

    // Listen for real-time team updates
    socket.on("team_updated", (data) => {
      console.log("Team updated:", data);

      // Update match state with new data
      setMatch(data.match);
      const formatParts = data.match.format.split("v").map(Number);
      setTeamASlots(formatParts[0] || 7);
      setTeamBSlots(formatParts[1] || 7);

      // Update teams
      const newTeamA = data.match.players
        .filter((player) => player.team === "A")
        .map((player) => ({
          id: player.id,
          name: player.name,
          isHost: player.name === data.match.host,
          avatar: player.name.slice(0, 2).toUpperCase(),
        }));
      const newTeamB = data.match.players
        .filter((player) => player.team === "B")
        .map((player) => ({
          id: player.id,
          name: player.name,
          isHost: player.name === data.match.host,
          avatar: player.name.slice(0, 2).toUpperCase(),
        }));

      setTeamA(newTeamA);
      setTeamB(newTeamB);

      // Clear loading state and show success message for join/leave
      setLoading(false);
      setError(null);
    });

    // Listen for join errors
    socket.on("join_team_error", (data) => {
      setError(data.message);
      setLoading(false);
    });

    // Listen for leave errors
    socket.on("leave_team_error", (data) => {
      setError(data.message);
      setLoading(false);
    });

    // Listen for new messages
    socket.on("new_message", (data) => {
      console.log("New message received:", data);
      setMessages((prev) => [...prev, data.message]);
    });

    // Listen for loaded messages
    socket.on("messages_loaded", (data) => {
      console.log("Messages loaded:", data);
      setMessages(data.messages);
    });

    // Listen for message errors
    socket.on("send_message_error", (data) => {
      toast.error(data.message);
    });

    socket.on("load_messages_error", (data) => {
      toast.error(data.message);
    });

    socket.on("match_settings_updated", (data) => {
      console.log("Match settings updated:", data);
      setMatch(data.match);
      // Update formData only after successful save
      setSettings({
        isPrivate: settings.visibility === "private",
        password: settings.password || "",
        teamASlots: settings.teamASize,
        teamBSlots: settings.teamBSize,
      });
      getMatch();
      loadMessages();
      setLoading(false);
      toast.success("The host updated the match settings!");
    });

    socket.on("settings_update_error", (data) => {
      setInputErrors({
        teamASlots:
          data.errors?.custom_size?.find((msg) => msg.includes("Team A")) ||
          data.errors?.custom_size?.[0] ||
          "",
        teamBSlots:
          data.errors?.custom_size?.find((msg) => msg.includes("Team B")) ||
          data.errors?.custom_size?.[0] ||
          "",
        password: data.errors?.password?.[0] || "",
      });
      setError(data.message);
      setLoading(false);
    });
    // Cleanup on unmount
    return () => {
      socket.emit("leave_lobby", matchId);
      socket.off("team_updated");
      socket.off("join_team_error");
      socket.off("leave_team_error");
      socket.off("new_message");
      socket.off("messages_loaded");
      socket.off("send_message_error");
      socket.off("load_messages_error");
      socket.off("match_settings_updated");
      socket.off("match_settings_error");
    };
  }, [matchId]);

  const addPlayer = (team) => {
    if (match?.visibility === "private" && match?.password) {
      setSelectedTeam(team);
      setIsPasswordModalOpen(true);
      return;
    }

    if (!user) {
      toast.error("You must be logged in to join a team");
      return;
    }

    if (isInTeam) {
      toast.error("You are already in a team");
      return;
    }

    const currentTeam = team === "A" ? teamA : teamB;
    const maxPerTeam = team === "A" ? teamASlots : teamBSlots;
    const customSizeParts = match?.custom_size?.split("v").map(Number) || [
      7, 7,
    ];
    const maxJoinable = team === "A" ? customSizeParts[0] : customSizeParts[1];

    if (currentTeam.length >= maxJoinable) {
      setError("Team is full");
      return;
    }

    setLoading(true);
    setError(null);

    socket.emit("join_team", {
      matchId: matchId,
      playerId: user.id,
      team: team,
    });
  };

  const removePlayer = (team, playerId) => {
    if (
      user.id !== playerId &&
      match?.host !== `${user.first_name} ${user.last_name}`
    ) {
      setError("You can only remove yourself or be the host to remove others");
      return;
    }

    const removePlayer = (team, playerId) => {
      if (user.id !== playerId && user.id !== match?.host_id) {
        setError(
          "You can only remove yourself or be the host to remove others"
        );
        return;
      }
      if (isWithinOneHour() && user.id !== match?.host_id) {
        toast.error("Cannot leave match within 1 hour of start");
        return;
      }
      setLoading(true);
      setError(null);
      socket.emit("leave_team", { matchId, playerId, team });
    };

    setLoading(true);
    setError(null);

    socket.emit("leave_team", {
      matchId: matchId,
      playerId: playerId,
      team: team,
    });
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const message = {
      id: Date.now(),
      text: newMessage.trim(),
      sender: `${user.first_name} ${user.last_name}`,
      senderId: user.id,
      timestamp: new Date().toISOString(),
      avatar: `${user.first_name.slice(0, 1)}${user.last_name.slice(
        0,
        1
      )}`.toUpperCase(),
    };

    // Emit message to socket
    socket.emit("send_message", {
      matchId: matchId,
      message: message,
    });

    // Add message locally
    //setMessages((prev) => [...prev, message]);
    setNewMessage("");
  };

  const handleChangeSettings = (field, value) => {
    if (field === "isPrivate" && value === false) {
      setSettings((prev) => ({
        ...prev,
        isPrivate: false,
        password: "",
      }));
      setInputErrors((prev) => ({ ...prev, teamASlots: "", teamBSlots: "" }));
    } else if (field === "teamASlots" || field === "teamBSlots") {
      const max = parseInt(match?.format?.split("v")[0]) || 7;
      const min = field === "teamASlots" ? teamA.length : teamB.length;
      const parsedValue = parseInt(value) || min;
      const clampedValue = Math.max(min, Math.min(max, parsedValue));
      const errorMessage =
        parsedValue !== clampedValue
          ? `Team size must be between ${min} and ${max}`
          : "";
      setSettings((prev) => ({
        ...prev,
        [field]: clampedValue,
      }));
      setInputErrors((prev) => ({
        ...prev,
        [field]: errorMessage,
      }));
    } else if (field === "password") {
      if (value.length < 3 || value.length > 6) {
        setInputErrors((prev) => ({
          ...prev,
          password: "Password must be 3-6 characters long",
        }));
      } else {
        setInputErrors((prev) => ({ ...prev, password: "" }));
      }
      setSettings((prev) => ({
        ...prev,
        [field]: value,
      }));
    } else {
      setSettings((prev) => ({
        ...prev,
        [field]: value,
      }));
      setInputErrors((prev) => ({ ...prev, teamASlots: "", teamBSlots: "" }));
    }
    console.log("Updated settings:", {
      ...settings,
      [field]:
        field === "teamASlots" || field === "teamBSlots"
          ? Math.max(
              field === "teamASlots" ? teamA.length : teamB.length,
              Math.min(
                parseInt(match?.format?.split("v")[0]) || 7,
                parseInt(value) || 0
              )
            )
          : value,
    });
  };

  // Handle save settings
  const handleSaveSettings = async () => {
    if (!user || match?.host !== `${user.first_name} ${user.last_name}`) {
      toast.error("Only the host can update match settings");
      return;
    }

    setLoading(true);
    setError(null);
    console.log(settings);

    try {
      socket.emit("update_match_settings", {
        matchId: matchId,
        settings: {
          isPrivate: settings.isPrivate,
          password: settings.password,
          teamASlots: settings.teamASlots,
          teamBSlots: settings.teamBSlots,
        },
      });
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error updating match settings:", error);
      setError("Failed to update match settings");
      setLoading(false);
    }
  };

  const handlePasswordSubmit = () => {
    if (!passwordToJoin.trim()) {
      setPasswordError("Please enter a password");
      return;
    }

    if (passwordToJoin !== match?.password) {
      setPasswordError("Incorrect password");
      return;
    }

    setIsPasswordModalOpen(false);
    setPasswordToJoin("");
    setPasswordError("");

    if (!user) {
      toast.error("You must be logged in to join a team");
      return;
    }

    if (isInTeam) {
      toast.error("You are already in a team");
      return;
    }

    const currentTeam = selectedTeam === "A" ? teamA : teamB;
    const customSizeParts = match?.custom_size?.split("v").map(Number) || [
      7, 7,
    ];
    const maxJoinable =
      selectedTeam === "A" ? customSizeParts[0] : customSizeParts[1];

    if (currentTeam.length >= maxJoinable) {
      setError("Team is full");
      return;
    }

    setLoading(true);
    setError(null);

    socket.emit("join_team", {
      matchId: matchId,
      playerId: user.id,
      team: selectedTeam,
    });
  };

  const isWithinOneHour = () => {
    // function that calculates time , to prevent players from leaving .
    if (!match?.match_date || !match?.start_time) return false;
    try {
      const [datePart] = match.match_date.split(" ");
      const matchStart = new Date(`${datePart}T${match.start_time}+01:00`);
      const now = new Date();
      const timeDiff = matchStart - now;
      return timeDiff <= 3600000 && timeDiff > 0;
    } catch (e) {
      console.error("Error parsing match start time:", e);
      return false;
    }
  };

  const PlayerSlot = ({ player, team, index, onAdd, onRemove }) => {
    const customSizeParts = match?.custom_size?.split("v").map(Number) || [
      7, 7,
    ];
    const maxJoinable = team === "A" ? customSizeParts[0] : customSizeParts[1];
    const maxSlots = team === "A" ? teamASlots : teamBSlots;
    const isReserved = index + 1 > maxJoinable;
    const isLeaveDisabled = isWithinOneHour() && user?.id !== match?.host_id;

    if (isReserved) {
      return (
        <div className="w-full bg-gray-50 rounded-lg p-3 border-2 border-dashed border-gray-300 opacity-50">
          <div className="flex items-center justify-center space-x-2 text-gray-500">
            <span className="text-sm">Reserved for an outsider player</span>
          </div>
        </div>
      );
    }
    if (player) {
      return (
        <div className="group relative bg-gray-50 rounded-lg p-3 border border-gray-200 hover:border-emerald-400 transition-all duration-300">
          <div className={`flex items-center space-x-3`}>
            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {player.avatar}
            </div>
            <div className="flex-1">
              <div className={`flex items-center space-x-2`}>
                <span className="text-gray-900 font-medium text-sm">
                  {player.name}
                </span>
                {player.isHost && <Crown className="w-3 h-3 text-yellow-400" />}
              </div>
              <div className="text-emerald-400 text-xs">Ready</div>
            </div>
            {!player.isHost &&
              (user?.id === player.id ||
                match?.host === `${user?.first_name} ${user?.last_name}`) &&
              match?.match_status !== "completed" &&
              match?.match_status !== "ongoing" && (
                <button
                  onClick={() => {
                    if (isLeaveDisabled && user?.id === player.id) {
                      toast.error("Cannot leave match within 1 hour of start");
                      return;
                    }
                    onRemove(player.id);
                  }}
                  disabled={
                    loading || (isLeaveDisabled && user?.id === player.id)
                  }
                  className={`opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity ${
                    loading || (isLeaveDisabled && user?.id === player.id)
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  ×
                </button>
              )}
          </div>
        </div>
      );
    }

    return (
      <button
        onClick={() => onAdd(team)}
        disabled={loading || !user || isInTeam}
        className={`w-full bg-gray-50 rounded-lg p-3 border-2 border-dashed border-gray-300 hover:border-emerald-400 transition-all duration-300 group ${
          loading || !user || isInTeam ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <div className="flex items-center justify-center space-x-2 text-gray-500 group-hover:text-emerald-500">
          <Plus className="w-4 h-4" />
          <span className="text-sm">
            {!user
              ? "Login to Join"
              : isInTeam
              ? "You're already on a team"
              : loading
              ? "Joining..."
              : "Join Team"}
          </span>
        </div>
      </button>
    );
  };

  const customSizeParts = match?.custom_size?.split("v").map(Number) || [7, 7];
  const reservedTeamASlots = Math.max(0, teamASlots - customSizeParts[0]);
  const reservedTeamBSlots = Math.max(0, teamBSlots - customSizeParts[1]);
  const progressPercentage = match
    ? ((teamA.length + teamB.length + reservedTeamASlots + reservedTeamBSlots) /
        (teamASlots + teamBSlots)) *
      100
    : 0;

  return (
    <div className="min-h-screen text-gray-900">
      <Toaster position="top-center" reverseOrder={false} />{" "}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="%23f0fdf4"/><rect x="50" y="50" width="700" height="500" fill="none" stroke="%23059669" stroke-width="2"/><circle cx="400" cy="300" r="80" fill="none" stroke="%23059669" stroke-width="2"/><line x1="400" y1="50" x2="400" y2="550" stroke="%23059669" stroke-width="2"/><rect x="50" y="200" width="100" height="200" fill="none" stroke="%23059669" stroke-width="2"/><rect x="650" y="200" width="100" height="200" fill="none" stroke="%23059669" stroke-width="2"/><rect x="50" y="250" width="50" height="100" fill="none" stroke="%23059669" stroke-width="2"/><rect x="700" y="250" width="50" height="100" fill="none" stroke="%23059669" stroke-width="2"/></svg>')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="relative z-10 p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
            <button
              onClick={() => setError(null)}
              className="ml-2 text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        )}

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Match Lobby
                </h1>
                <p className="text-gray-600">Waiting for players...</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {match?.host_id == user?.id && (
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                  <DialogTrigger asChild>
                    <button className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-gray-700">
                      <Settings className="w-5 h-5" />
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Match Settings</DialogTitle>
                      <DialogDescription>
                        Configure your match settings and preferences.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-700">
                            Match Format
                          </label>
                          <span className="text-sm text-gray-500">
                            {match?.format || "7v7"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-700">
                            Private Match
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id="private-toggle"
                              checked={settings.isPrivate}
                              onChange={(e) =>
                                handleChangeSettings(
                                  "isPrivate",
                                  e.target.checked
                                )
                              }
                              className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500"
                            />
                            <label
                              htmlFor="private-toggle"
                              className="text-sm text-gray-500"
                            >
                              Private
                            </label>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700">
                            Password
                          </label>
                          <input
                            key={settings.isPrivate ? "private" : "public"}
                            type="password"
                            value={settings.password}
                            placeholder="Enter match password"
                            disabled={!settings.isPrivate}
                            onChange={(e) =>
                              handleChangeSettings("password", e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                          />
                          {inputErrors.password && (
                            <p className="text-red-500 text-xs">
                              {inputErrors.password}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                            Custom Team Size
                            <div className="relative group">
                              <Info className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute ml-10 bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-700 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                Use this section to reserve slots for people
                                without accounts.
                              </div>
                            </div>
                          </label>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-xs text-gray-500">
                                Team A
                              </label>
                              <input
                                type="number"
                                min={teamA.length}
                                max={
                                  parseInt(match?.format?.split("v")[0]) || 7
                                }
                                defaultValue={teamASlots}
                                onChange={(e) =>
                                  handleChangeSettings(
                                    "teamASlots",
                                    parseInt(e.target.value)
                                  )
                                }
                                className={`w-full px-3 py-2 border ${
                                  inputErrors.teamASlots
                                    ? "border-red-500"
                                    : "border-gray-300"
                                } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm`}
                              />
                              {inputErrors.teamASlots && (
                                <p className="text-xs text-red-500">
                                  {inputErrors.teamASlots}
                                </p>
                              )}
                            </div>
                            <div className="space-y-1">
                              <label className="text-xs text-gray-500">
                                Team B
                              </label>
                              <input
                                type="number"
                                min={teamB.length}
                                max={
                                  parseInt(match?.format?.split("v")[0]) || 7
                                }
                                defaultValue={teamBSlots}
                                onChange={(e) =>
                                  handleChangeSettings(
                                    "teamBSlots",
                                    parseInt(e.target.value)
                                  )
                                }
                                className={`w-full px-3 py-2 border ${
                                  inputErrors.teamBSlots
                                    ? "border-red-500"
                                    : "border-gray-300"
                                } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm`}
                              />
                              {inputErrors.teamBSlots && (
                                <p className="text-xs text-red-500">
                                  {inputErrors.teamBSlots}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-700">
                            Location
                          </label>
                          <span className="text-sm text-gray-500">
                            {match?.city || "Al-Hoceima"}, Morocco
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-700">
                            Host
                          </label>
                          <span className="text-sm text-gray-500">
                            {match?.host || "Unknown"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-gray-700">
                            Time Left
                          </label>
                          <span className="text-sm text-gray-500">
                            {match?.time_left || "in 3 days"}
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setIsModalOpen(false)}
                          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveSettings}
                          disabled={Object.values(inputErrors).some(
                            (err) => err
                          )}
                          className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                            Object.values(inputErrors).some((err) => err)
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-emerald-500 hover:bg-emerald-600"
                          }`}
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              <button className="p-2 bg-red-100 rounded-lg hover:bg-red-200 transition-colors text-red-600">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>
                Players: {teamA.length + teamB.length}/{teamASlots + teamBSlots}
              </span>
              <span>{Math.round(progressPercentage)}% Full</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
        <Dialog
          open={isPasswordModalOpen}
          onOpenChange={(open) => {
            setIsPasswordModalOpen(open);
            if (!open) {
              setPasswordToJoin("");
              setPasswordError("");
              setLoading(false);
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Enter Match Password</DialogTitle>
              <DialogDescription>
                This match is private. Please enter the password to join.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <input
                  type="password"
                  value={passwordToJoin}
                  onChange={(e) => setPasswordToJoin(e.target.value)}
                  placeholder="Enter password"
                  className={`w-full px-3 py-2 border ${
                    passwordError ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm`}
                />
                {passwordError && (
                  <p className="text-xs text-red-500">{passwordError}</p>
                )}
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(false);
                    setPasswordToJoin("");
                    setPasswordError("");
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePasswordSubmit}
                  disabled={loading}
                  className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-emerald-500 hover:bg-emerald-600 cursor-pointer"
                  }`}
                >
                  Join Match
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="text-center">
                <h2 className="text-xl font-bold mb-2 text-gray-900">Team A</h2>
                <div className="text-sm text-gray-600 mb-4">
                  {teamA.length}/{teamASlots} players
                </div>
              </div>
              <div className="space-y-3">
                {Array.from({ length: teamASlots }, (_, i) => (
                  <PlayerSlot
                    key={i}
                    player={teamA[i]}
                    team="A"
                    index={i}
                    onAdd={addPlayer}
                    onRemove={(id) => removePlayer("A", id)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 shadow-lg text-center min-w-[280px]">
                <div className="text-3xl font-bold mb-2 bg-gradient-to-r from-emerald-400 to-emerald-400 bg-clip-text text-transparent">
                  {match?.format || "7v7"}
                </div>
                <div className="text-6xl font-bold mb-4 text-gray-900">
                  {match?.result}
                </div>
                <div className="text-gray-600 text-sm mb-4">Current Score</div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-center space-x-2 text-gray-700">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                    <span>{match?.city || "Al-Hoceima"}, Morocco</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-gray-700">
                    <Clock className="w-4 h-4 text-emerald-500" />
                    <span>{match?.match_date || "in 3 days"}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-gray-700">
                    <Lock className="w-4 h-4 text-emerald-500" />
                    <span>
                      {match?.visibility
                        ? match.visibility.charAt(0).toUpperCase() +
                          match.visibility.slice(1).toLowerCase()
                        : "Public"}{" "}
                      Match
                    </span>
                  </div>

                  <div className="text-red-600 font-medium">
                    Cannot leave match within 1 hour of start
                  </div>
                </div>
              </div>

              {match &&
                (() => {
                  const isTeamsFull =
                    teamA.length + reservedTeamASlots === teamASlots &&
                    teamB.length + reservedTeamBSlots === teamBSlots;
                  let buttonText = "";
                  let isDisabled = false;
                  let buttonStyles =
                    "w-full py-3 rounded-lg font-medium transition-all";
                  let onClickHandler = null;

                  switch (match.match_status) {
                    case "scheduled":
                      buttonText = isTeamsFull
                        ? "Start Match"
                        : `Waiting for ${
                            teamASlots +
                            teamBSlots -
                            (teamA.length +
                              teamB.length +
                              reservedTeamASlots +
                              reservedTeamBSlots)
                          } more players`;
                      isDisabled = !isTeamsFull;
                      buttonStyles += isTeamsFull
                        ? " bg-emerald-500 hover:bg-emerald-600 text-white"
                        : " bg-gray-200 text-gray-500 cursor-not-allowed";
                      onClickHandler = isTeamsFull
                        ? () => socket.emit("start_match", { matchId })
                        : null;
                      break;
                    case "ongoing":
                      buttonText =
                        "Stats will be available after the match finishes";
                      isDisabled = true;
                      buttonStyles +=
                        " bg-gray-200 text-gray-500 cursor-not-allowed";
                      break;
                    case "completed":
                      buttonText = "Match Stats";
                      isDisabled = false;
                      buttonStyles +=
                        " bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer";
                      onClickHandler = () =>
                        navigate(`/matches/${matchId}/stats`);
                      break;
                    case "cancelled":
                      buttonText = "Match Cancelled";
                      isDisabled = true;
                      buttonStyles +=
                        " bg-gray-200 text-gray-500 cursor-not-allowed";
                      break;
                    default:
                      buttonText = "Unknown Status";
                      isDisabled = true;
                      buttonStyles +=
                        " bg-gray-200 text-gray-500 cursor-not-allowed";
                  }

                  return (
                    <button
                      className={buttonStyles}
                      disabled={isDisabled}
                      onClick={onClickHandler}
                    >
                      {buttonText}
                    </button>
                  );
                })()}
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <h2 className="text-xl font-bold mb-2 text-gray-900">Team B</h2>
                <div className="text-sm text-gray-600 mb-4">
                  {teamB.length}/{teamBSlots} players
                </div>
              </div>
              <div className="space-y-3">
                {Array.from({ length: teamBSlots }, (_, i) => (
                  <PlayerSlot
                    key={i}
                    player={teamB[i]}
                    team="B"
                    index={i}
                    onAdd={addPlayer}
                    onRemove={(id) => removePlayer("B", id)}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-8 max-w-4xl mx-auto">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-lg overflow-hidden">
              <div
                className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => setChatExpanded(!chatExpanded)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Common Chat
                    </h3>
                    <p className="text-sm text-gray-600">
                      {messages.length === 0
                        ? "No messages"
                        : `${messages.length} message${
                            messages.length !== 1 ? "s" : ""
                          }`}
                    </p>
                  </div>
                </div>
                <div
                  className={`transform transition-transform ${
                    chatExpanded ? "rotate-180" : ""
                  }`}
                >
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              {chatExpanded && (
                <div className="p-4">
                  {/* Messages Container */}
                  <div className="h-64 overflow-y-auto mb-4 space-y-3 border border-gray-200 rounded-lg p-3 bg-gray-50">
                    {messages.length === 0 ? (
                      <div className="flex items-center justify-center h-full text-gray-500">
                        <div className="text-center">
                          <MessageCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                          <p className="text-sm">No messages yet</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Start the conversation!
                          </p>
                        </div>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message.id}
                          className="flex items-start space-x-3"
                        >
                          <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {message.avatar}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-sm font-medium text-gray-900">
                                {message.sender}
                              </span>
                              <span className="text-xs text-gray-500">
                                {new Date(
                                  message.timestamp
                                ).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 bg-white rounded-lg p-2 border">
                              {message.text}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Message Input */}
                  <form onSubmit={sendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={
                        user ? "Type a message..." : "Login to send messages"
                      }
                      disabled={!user}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    />
                    <button
                      type="submit"
                      disabled={!user || !newMessage.trim()}
                      className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchLobby;
