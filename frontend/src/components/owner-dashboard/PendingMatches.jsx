import React, { useState, useEffect } from "react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import {
  User,
  Eye,
  EyeOff,
  Info,
  Search,
  Calendar,
  Clock,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import toast, { Toaster } from "react-hot-toast";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";

export default function PendingMatches() {
  const { pendingMatches, loading, error, refreshData } = useOwnerDashboard();
  const [filteredMatches, setFilteredMatches] = useState([]);
  const [displayedMatches, setDisplayedMatches] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [playerStats, setPlayerStats] = useState([]);
  const [matchResults, setMatchResults] = useState({
    team_a_score: 0,
    team_b_score: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const MATCHES_PER_PAGE = 10;

  // Filter matches based on search term and date
  useEffect(() => {
    if (!pendingMatches) return;

    let filtered = pendingMatches;

    if (searchTerm.trim() !== "") {
      filtered = filtered.filter(
        (match) =>
          match.match_code.toString().includes(searchTerm) ||
          match.id.toString().includes(searchTerm)
      );
    }

    if (dateFilter) {
      filtered = filtered.filter((match) => {
        const matchDate = new Date(match.match_date)
          .toISOString()
          .split("T")[0];
        return matchDate === dateFilter;
      });
    }

    setFilteredMatches(filtered);
    setCurrentPage(1);
  }, [pendingMatches, searchTerm, dateFilter]);

  // Update displayed matches when filtered matches or page changes
  useEffect(() => {
    const startIndex = 0;
    const endIndex = currentPage * MATCHES_PER_PAGE;
    setDisplayedMatches(filteredMatches.slice(startIndex, endIndex));
  }, [filteredMatches, currentPage]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 1000
      ) {
        if (displayedMatches.length < filteredMatches.length) {
          setCurrentPage((prev) => prev + 1);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [displayedMatches.length, filteredMatches.length]);

  // Helper functions
  const getPitchImage = (photo) => {
    if (photo) {
      return `http://localhost:8000/storage/pitches/images/${photo}`;
    }
    return "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop";
  };

  const getPlayerImage = (photo) => {
    if (photo) {
      return `http://localhost:8000/storage/users/photos/${photo}`;
    }
    return "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop";
  };

  const formatPrice = (totalPrice) => {
    if (totalPrice && parseFloat(totalPrice) > 0) {
      return `${parseFloat(totalPrice).toFixed(0)} MAD`;
    }
    return "Free";
  };

  const formatTime = (timeString) => {
    if (!timeString || timeString === "00:00:00") return "Time TBD";
    const [hours, minutes] = timeString.split(":");
    const hour24 = parseInt(hours);
    const hour12 = hour24 % 12 || 12;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return `${hour12}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setDateFilter("");
  };

  // Dialog handlers
  const openDialog = (match) => {
    console.log("Match data:", match);
    if (!match.id || !match.players_in_match?.length) {
      toast.error("No players or invalid match data");
      setIsOpen(false);
      setSelectedMatch(null);
      setPlayerStats([]);
      return;
    }
    console.log("Players in match:", match.players_in_match);
    setSelectedMatch(match);
    setPlayerStats(
      match.players_in_match.map((player) => ({
        player_id: parseInt(player.player_id),
        goals: parseInt(player.goals) || 0,
        assists: parseInt(player.assists) || 0,
        is_absent: player.is_absent || false,
      }))
    );
    setMatchResults({
      team_a_score: parseInt(match.team_a_score) || 0,
      team_b_score: parseInt(match.team_b_score) || 0,
    });
    setIsOpen(true);
  };

  const closeDialog = () => {
    setIsOpen(false);
    setSelectedMatch(null);
    setPlayerStats([]);
    setMatchResults({ team_a_score: 0, team_b_score: 0 });
  };

  const handleStatChange = (playerId, field, value) => {
    if (field === "is_absent") {
      setPlayerStats((prev) =>
        prev.map((stat) =>
          stat.player_id === playerId ? { ...stat, is_absent: value } : stat
        )
      );
    } else {
      const numValue = Math.max(0, parseInt(value) || 0);
      setPlayerStats((prev) =>
        prev.map((stat) =>
          stat.player_id === playerId ? { ...stat, [field]: numValue } : stat
        )
      );
    }
  };

  const handleMatchResultChange = (field, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    setMatchResults((prev) => ({ ...prev, [field]: numValue }));
  };

  const saveStats = async () => {
    try {
      setIsSubmitting(true);
      console.log("Sending payload:", {
        match_id: selectedMatch.id,
        stats: playerStats,
        match_results: matchResults,
      });
      await ownerDashboardApi.storeMatchStats(selectedMatch.id, {
        stats: playerStats,
        team_a_score: matchResults.team_a_score,
        team_b_score: matchResults.team_b_score,
      });

      toast.success(
        `Player stats and match result for match ${selectedMatch.match_code} saved!`,
        {
          duration: 3000,
        }
      );
      setIsSubmitting(false);
      closeDialog();
      refreshData();
    } catch (error) {
      console.error("API error:", error.response?.data, error.response?.status);
      toast.error("Failed to save player stats or match result. Try again.", {
        duration: 3000,
      });
    }
  };

  // Group players by team
  const groupPlayersByTeam = (players) => {
    const teamA = players.filter((p) => p.team === "A");
    const teamB = players.filter((p) => p.team === "B");
    const unassigned = players.filter((p) => !p.team);
    return { teamA, teamB, unassigned };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading pending matches...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mx-6 mt-8">
        <div className="flex items-center">
          <div className="w-5 h-5 text-red-500 mr-3">⚠</div>
          <h3 className="text-red-800 font-medium">
            Error Loading Pending Matches
          </h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-8">
      <Toaster />
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Pending Matches
        </h1>
        <p className="text-gray-600">
          Matches waiting for player data completion
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by Match ID or Code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>
        {(searchTerm || dateFilter) && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t">
            <p className="text-sm text-gray-600">
              Found {filteredMatches.length} match(es)
            </p>
            <button
              onClick={clearFilters}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* No matches state */}
      {filteredMatches.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-500 text-2xl">⚽</span>
            </div>
            <h3 className="text-gray-800 font-medium mb-2">
              {searchTerm || dateFilter
                ? "No matches found"
                : "No Pending Matches"}
            </h3>
            <p className="text-gray-600">
              {searchTerm || dateFilter
                ? "Try adjusting your search terms."
                : "All matches have completed data collection."}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedMatches.map((match) => (
              <div
                key={match.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-200"
              >
                <div className="h-32 bg-gray-100 overflow-hidden relative">
                  <img
                    src={getPitchImage(match.photo)}
                    alt={match.pitch_name}
                    className="w-full h-full object-cover"
                  />
                  {match.missing_stats_count > 0 && (
                    <div className="absolute top-2 left-2">
                      <div className="bg-orange-500 text-white px-2 py-1 rounded-full flex items-center gap-1 text-xs font-medium">
                        <AlertTriangle className="w-3 h-3" />
                        <span>+{match.missing_stats_count}</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 mb-0.5">
                        {match.pitch_name}
                      </h3>
                      <div className="flex items-center text-gray-600 text-xs">
                        <User className="w-3 h-3 mr-1" />
                        <span>@{match.host_username}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full text-xs font-medium">
                        pending
                      </span>
                      {match.visibility === "public" ? (
                        <Eye className="w-3 h-3 text-gray-400" />
                      ) : (
                        <EyeOff className="w-3 h-3 text-gray-400" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Code:</span>
                      <span className="font-mono font-semibold">
                        #{match.match_code}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">
                        {formatDate(match.match_date)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Time:</span>
                      <span className="font-medium">
                        {formatTime(match.start_time)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">
                        {match.duration_hours}h
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs border-t pt-1">
                      <span className="text-gray-600">Total Price:</span>
                      <span className="font-bold text-emerald-600 text-sm">
                        {formatPrice(match.total_price)}
                      </span>
                    </div>
                  </div>
                  {match.missing_stats_count > 0 && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 mb-3">
                      <div className="flex items-center text-orange-700 text-xs">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        <span className="font-medium">
                          {match.missing_stats_count} player
                          {match.missing_stats_count > 1 ? "s" : ""} pending
                        </span>
                      </div>
                    </div>
                  )}
                  <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                      <Button
                        className="w-full bg-emerald-100 hover:bg-emerald-300 text-gray-700 cursor-pointer"
                        onClick={() => openDialog(match)}
                      >
                        <Info className="w-3 h-3 mr-1.5" />
                        Store match's stats
                      </Button>
                    </DialogTrigger>
                    {selectedMatch && (
                      <DialogContent className="sm:max-w-[1000px] max-h-[80vh] flex flex-col">
                        <DialogHeader className="flex-shrink-0">
                          <DialogTitle className="text-xl">
                            Store Stats for Match #{selectedMatch.match_code}
                          </DialogTitle>
                          <DialogDescription>
                            Enter the final score, goals ⚽ and assists 🎯 for
                            each player, and mark if absent.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="flex-1 overflow-y-auto min-h-0 px-1">
                          {/* Match Result Section */}
                          <div className="mb-8 bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-200 rounded-xl p-6">
                            <div className="text-center mb-4">
                              <h3 className="text-xl font-bold text-gray-900 mb-1">
                                🏆 Match Result
                              </h3>
                              <p className="text-sm text-gray-600">
                                Enter the final score of the match
                              </p>
                            </div>
                            <div className="flex items-center justify-center space-x-8">
                              <div className="text-center">
                                <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-4 min-w-[120px]">
                                  <h4 className="text-lg font-semibold text-blue-800 mb-2">
                                    Team A
                                  </h4>
                                  <Input
                                    type="number"
                                    min={0}
                                    value={matchResults.team_a_score}
                                    onChange={(e) =>
                                      handleMatchResultChange(
                                        "team_a_score",
                                        e.target.value
                                      )
                                    }
                                    className="text-center text-2xl font-bold h-16 text-blue-800 bg-white border-blue-300 focus:border-blue-500"
                                    placeholder="0"
                                  />
                                </div>
                              </div>
                              <div className="text-4xl font-bold text-gray-400">
                                VS
                              </div>
                              <div className="text-center">
                                <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 min-w-[120px]">
                                  <h4 className="text-lg font-semibold text-red-800 mb-2">
                                    Team B
                                  </h4>
                                  <Input
                                    type="number"
                                    min={0}
                                    value={matchResults.team_b_score}
                                    onChange={(e) =>
                                      handleMatchResultChange(
                                        "team_b_score",
                                        e.target.value
                                      )
                                    }
                                    className="text-center text-2xl font-bold h-16 text-red-800 bg-white border-red-300 focus:border-red-500"
                                    placeholder="0"
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="text-center mt-4">
                              <div className="inline-flex items-center space-x-2 bg-white border border-gray-300 rounded-full px-4 py-2">
                                <span className="text-sm text-gray-600">
                                  Final Score:
                                </span>
                                <span className="font-mono text-lg font-bold text-gray-900">
                                  {matchResults.team_a_score} -{" "}
                                  {matchResults.team_b_score}
                                </span>
                              </div>
                            </div>
                          </div>
                          {/* Player Stats Section */}
                          <div className="mb-6">
                            <div className="text-center mb-6">
                              <h3 className="text-xl font-bold text-gray-900 mb-1">
                                👥 Player Statistics
                              </h3>
                              <p className="text-sm text-gray-600">
                                Record individual player performance
                              </p>
                            </div>
                            {selectedMatch.players_in_match.length === 0 ? (
                              <p className="text-gray-600 text-sm">
                                No players joined this match.
                              </p>
                            ) : (
                              (() => {
                                const { teamA, teamB, unassigned } =
                                  groupPlayersByTeam(
                                    selectedMatch.players_in_match
                                  );
                                return (
                                  <>
                                    {(teamA.length > 0 || teamB.length > 0) && (
                                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                                        {/* Team A */}
                                        <div>
                                          <h3 className="text-lg font-semibold text-gray-900 mb-3 pb-2 border-b border-blue-200 bg-blue-50 px-3 py-2 rounded-lg">
                                            Team A Players
                                          </h3>
                                          <div className="space-y-3">
                                            {teamA.map((player) => (
                                              <div
                                                key={player.player_id}
                                                className="bg-white border border-gray-200 rounded-lg p-4"
                                              >
                                                <div className="flex items-center space-x-3 mb-3">
                                                  <img
                                                    src={getPlayerImage(
                                                      player.photo
                                                    )}
                                                    alt={player.username}
                                                    className="w-12 h-12 rounded-full object-cover"
                                                  />
                                                  <div className="flex-1">
                                                    <p className="font-medium text-gray-900">
                                                      {player.first_name}{" "}
                                                      {player.last_name}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                      @{player.username}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                      Confirmed:{" "}
                                                      {player.is_confirmed
                                                        ? "✓ Yes"
                                                        : "✗ No"}
                                                    </p>
                                                  </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-3">
                                                  <div>
                                                    <Label
                                                      htmlFor={`goals-${player.player_id}`}
                                                      className="text-sm font-medium"
                                                    >
                                                      Goals ⚽
                                                    </Label>
                                                    <Input
                                                      id={`goals-${player.player_id}`}
                                                      type="number"
                                                      min={0}
                                                      value={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.goals || 0
                                                      }
                                                      onChange={(e) =>
                                                        handleStatChange(
                                                          player.player_id,
                                                          "goals",
                                                          e.target.value
                                                        )
                                                      }
                                                      className="mt-1"
                                                      disabled={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.is_absent
                                                      }
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label
                                                      htmlFor={`assists-${player.player_id}`}
                                                      className="text-sm font-medium"
                                                    >
                                                      Assists 🎯
                                                    </Label>
                                                    <Input
                                                      id={`assists-${player.player_id}`}
                                                      type="number"
                                                      min={0}
                                                      value={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.assists || 0
                                                      }
                                                      onChange={(e) =>
                                                        handleStatChange(
                                                          player.player_id,
                                                          "assists",
                                                          e.target.value
                                                        )
                                                      }
                                                      className="mt-1"
                                                      disabled={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.is_absent
                                                      }
                                                    />
                                                  </div>
                                                  <div className="flex flex-col justify-center">
                                                    <div className="flex items-center space-x-2 mt-1">
                                                      <Checkbox
                                                        id={`absent-${player.player_id}`}
                                                        checked={
                                                          playerStats.find(
                                                            (stat) =>
                                                              stat.player_id ===
                                                              player.player_id
                                                          )?.is_absent || false
                                                        }
                                                        onCheckedChange={(
                                                          checked
                                                        ) =>
                                                          handleStatChange(
                                                            player.player_id,
                                                            "is_absent",
                                                            checked
                                                          )
                                                        }
                                                      />
                                                      <Label
                                                        htmlFor={`absent-${player.player_id}`}
                                                        className="text-sm"
                                                      >
                                                        Absent
                                                      </Label>
                                                    </div>
                                                  </div>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                        {/* Team B */}
                                        <div>
                                          <h3 className="text-lg font-semibold text-gray-900 mb-3 pb-2 border-b border-red-200 bg-red-50 px-3 py-2 rounded-lg">
                                            Team B Players
                                          </h3>
                                          <div className="space-y-3">
                                            {teamB.map((player) => (
                                              <div
                                                key={player.player_id}
                                                className="bg-white border border-gray-200 rounded-lg p-4"
                                              >
                                                <div className="flex items-center space-x-3 mb-3">
                                                  <img
                                                    src={getPlayerImage(
                                                      player.photo
                                                    )}
                                                    alt={player.username}
                                                    className="w-12 h-12 rounded-full object-cover"
                                                  />
                                                  <div className="flex-1">
                                                    <p className="font-medium text-gray-900">
                                                      {player.first_name}{" "}
                                                      {player.last_name}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                      @{player.username}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                      Confirmed:{" "}
                                                      {player.is_confirmed
                                                        ? "✓ Yes"
                                                        : "✗ No"}
                                                    </p>
                                                  </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-3">
                                                  <div>
                                                    <Label
                                                      htmlFor={`goals-${player.player_id}`}
                                                      className="text-sm font-medium"
                                                    >
                                                      Goals ⚽
                                                    </Label>
                                                    <Input
                                                      id={`goals-${player.player_id}`}
                                                      type="number"
                                                      min={0}
                                                      value={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.goals || 0
                                                      }
                                                      onChange={(e) =>
                                                        handleStatChange(
                                                          player.player_id,
                                                          "goals",
                                                          e.target.value
                                                        )
                                                      }
                                                      className="mt-1"
                                                      disabled={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.is_absent
                                                      }
                                                    />
                                                  </div>
                                                  <div>
                                                    <Label
                                                      htmlFor={`assists-${player.player_id}`}
                                                      className="text-sm font-medium"
                                                    >
                                                      Assists 🎯
                                                    </Label>
                                                    <Input
                                                      id={`assists-${player.player_id}`}
                                                      type="number"
                                                      min={0}
                                                      value={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.assists || 0
                                                      }
                                                      onChange={(e) =>
                                                        handleStatChange(
                                                          player.player_id,
                                                          "assists",
                                                          e.target.value
                                                        )
                                                      }
                                                      className="mt-1"
                                                      disabled={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.is_absent
                                                      }
                                                    />
                                                  </div>
                                                  <div className="flex flex-col justify-center">
                                                    <div className="flex items-center space-x-2 mt-1">
                                                      <Checkbox
                                                        id={`absent-${player.player_id}`}
                                                        checked={
                                                          playerStats.find(
                                                            (stat) =>
                                                              stat.player_id ===
                                                              player.player_id
                                                          )?.is_absent || false
                                                        }
                                                        onCheckedChange={(
                                                          checked
                                                        ) =>
                                                          handleStatChange(
                                                            player.player_id,
                                                            "is_absent",
                                                            checked
                                                          )
                                                        }
                                                      />
                                                      <Label
                                                        htmlFor={`absent-${player.player_id}`}
                                                        className="text-sm"
                                                      >
                                                        Absent
                                                      </Label>
                                                    </div>
                                                  </div>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                    {/* Unassigned */}
                                    {unassigned.length > 0 && (
                                      <div className="mb-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-200 bg-gray-50 px-3 py-2 rounded-lg">
                                          Unassigned Players
                                        </h3>
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                          {unassigned.map((player) => (
                                            <div
                                              key={player.player_id}
                                              className="bg-white border border-gray-200 rounded-lg p-4"
                                            >
                                              <div className="flex items-center space-x-3 mb-3">
                                                <img
                                                  src={getPlayerImage(
                                                    player.photo
                                                  )}
                                                  alt={player.username}
                                                  className="w-12 h-12 rounded-full object-cover"
                                                />
                                                <div className="flex-1">
                                                  <p className="font-medium text-gray-900">
                                                    {player.first_name}{" "}
                                                    {player.last_name}
                                                  </p>
                                                  <p className="text-sm text-gray-500">
                                                    @{player.username}
                                                  </p>
                                                  <p className="text-xs text-gray-500">
                                                    Confirmed:{" "}
                                                    {player.is_confirmed
                                                      ? "✓ Yes"
                                                      : "✗ No"}
                                                  </p>
                                                </div>
                                              </div>
                                              <div className="grid grid-cols-3 gap-3">
                                                <div>
                                                  <Label
                                                    htmlFor={`goals-${player.player_id}`}
                                                    className="text-sm font-medium"
                                                  >
                                                    Goals ⚽
                                                  </Label>
                                                  <Input
                                                    id={`goals-${player.player_id}`}
                                                    type="number"
                                                    min={0}
                                                    value={
                                                      playerStats.find(
                                                        (stat) =>
                                                          stat.player_id ===
                                                          player.player_id
                                                      )?.goals || 0
                                                    }
                                                    onChange={(e) =>
                                                      handleStatChange(
                                                        player.player_id,
                                                        "goals",
                                                        e.target.value
                                                      )
                                                    }
                                                    className="mt-1"
                                                    disabled={
                                                      playerStats.find(
                                                        (stat) =>
                                                          stat.player_id ===
                                                          player.player_id
                                                      )?.is_absent
                                                    }
                                                  />
                                                </div>
                                                <div>
                                                  <Label
                                                    htmlFor={`assists-${player.player_id}`}
                                                    className="text-sm font-medium"
                                                  >
                                                    Assists 🎯
                                                  </Label>
                                                  <Input
                                                    id={`assists-${player.player_id}`}
                                                    type="number"
                                                    min={0}
                                                    value={
                                                      playerStats.find(
                                                        (stat) =>
                                                          stat.player_id ===
                                                          player.player_id
                                                      )?.assists || 0
                                                    }
                                                    onChange={(e) =>
                                                      handleStatChange(
                                                        player.player_id,
                                                        "assists",
                                                        e.target.value
                                                      )
                                                    }
                                                    className="mt-1"
                                                    disabled={
                                                      playerStats.find(
                                                        (stat) =>
                                                          stat.player_id ===
                                                          player.player_id
                                                      )?.is_absent
                                                    }
                                                  />
                                                </div>
                                                <div className="flex flex-col justify-center">
                                                  <div className="flex items-center space-x-2 mt-1">
                                                    <Checkbox
                                                      id={`absent-${player.player_id}`}
                                                      checked={
                                                        playerStats.find(
                                                          (stat) =>
                                                            stat.player_id ===
                                                            player.player_id
                                                        )?.is_absent || false
                                                      }
                                                      onCheckedChange={(
                                                        checked
                                                      ) =>
                                                        handleStatChange(
                                                          player.player_id,
                                                          "is_absent",
                                                          checked
                                                        )
                                                      }
                                                    />
                                                    <Label
                                                      htmlFor={`absent-${player.player_id}`}
                                                      className="text-sm"
                                                    >
                                                      Absent
                                                    </Label>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </>
                                );
                              })()
                            )}
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2 mt-4 pt-4 border-t flex-shrink-0 bg-white">
                          <Button variant="outline" onClick={closeDialog}>
                            Cancel
                          </Button>
                          <Button
                            disabled={isSubmitting}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white"
                            onClick={saveStats}
                          >
                            {isSubmitting && (
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            )}
                            {isSubmitting ? "Saving ..." : "Save Stats"}
                          </Button>
                        </div>
                      </DialogContent>
                    )}
                  </Dialog>
                </div>
              </div>
            ))}
          </div>
          {displayedMatches.length < filteredMatches.length && (
            <div className="flex items-center justify-center mt-8 py-4">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-gray-600 text-sm">
                  Loading more matches...
                </span>
              </div>
            </div>
          )}
          <div className="text-center text-gray-500 text-sm mt-6">
            Showing {displayedMatches.length} of {filteredMatches.length}{" "}
            matches
          </div>
        </>
      )}
    </div>
  );
}
