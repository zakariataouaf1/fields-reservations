import React, { useEffect, useState } from "react";
import ownerDashboardApi from "../../services/owner-dashboard/ownerDashboardApi";
import { useNavigate, useParams } from "react-router-dom";
import { Bracket, Seed, SeedItem, SeedTeam } from "react-brackets";
import { Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const EliminationStage = () => {
  const { tournamentId } = useParams();
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isReseting, setIsReseting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEliminationData = async () => {
      console.log("Fetching elimination data for tournamentId:", tournamentId);
      if (!tournamentId || isNaN(tournamentId)) {
        setError("Invalid tournament ID");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await ownerDashboardApi.getEliminationStageData(
          tournamentId
        );
        console.log("API Response:", response);
        const data = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        console.log("Elimination Stage Matches:", data);
        setRounds(data);
        setLoading(false);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Failed to load elimination stage data"
        );

        setLoading(false);
      }
    };

    fetchEliminationData();
  }, [tournamentId]);

  // Modified updateMatchScore to only update the specific match, not refetch all data
  const updateMatchScore = async (matchId, teamAScore, teamBScore) => {
    try {
      console.log(`Updating match ${matchId}: ${teamAScore} - ${teamBScore}`);
      await ownerDashboardApi.storeEliminationMatchStats(matchId, {
        team_a_score: parseInt(teamAScore, 10),
        team_b_score: parseInt(teamBScore, 10),
      });

      // Update only the specific match in state instead of refetching all data
      setRounds((prevRounds) => {
        return prevRounds.map((round) => ({
          ...round,
          matches: round.matches.map((match) =>
            match.id === matchId
              ? {
                  ...match,
                  team_a_score: parseInt(teamAScore, 10),
                  team_b_score: parseInt(teamBScore, 10),
                }
              : match
          ),
        }));
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update match score",
        {
          position: "top-right",
          style: {
            background: "#f87171",
            color: "#fff",
            fontSize: "14px",
            padding: "8px 16px",
          },
          duration: 4000,
        }
      );
    }
  };

  const generateNextRound = async () => {
    try {
      setIsGenerating(true);
      console.log(`Generating next round for tournamentId: ${tournamentId}`);
      await ownerDashboardApi.generateNextEliminationRound(tournamentId);

      // Only refetch data after explicitly generating next round
      const response = await ownerDashboardApi.getEliminationStageData(
        tournamentId
      );
      const data = Array.isArray(response.data?.data) ? response.data.data : [];
      setRounds(data);
    } catch (error) {
      console.error(
        "Failed to generate next round:",
        error.response?.data || error.message
      );
      toast.error(
        error.response?.data?.message || "Failed to generate next round",
        {
          position: "top-right",
          style: {
            background: "#f87171",
            color: "#fff",
            fontSize: "14px",
            padding: "8px 16px",
          },
          duration: 4000,
        }
      );
    }

    setIsGenerating(false);
  };

  const resetStage = async (roundIndex) => {
    const roundToReset = rounds[roundIndex];
    if (!roundToReset) {
      console.error("Invalid round to reset:", roundIndex);
      setError("Cannot reset this stage");
      return;
    }

    // Prevent resetting an earlier round if later rounds exist
    if (roundIndex < rounds.length - 1) {
      setError("Cannot reset this stage until later stages are reset");
      return;
    }

    try {
      setIsReseting(true);
      console.log(
        `Resetting stage: ${roundToReset.round_name} (ID: ${roundToReset.round_id})`
      );
      await ownerDashboardApi.resetEliminationRound(
        tournamentId,
        roundToReset.round_id
      );
      const response = await ownerDashboardApi.getEliminationStageData(
        tournamentId
      );
      const data = Array.isArray(response.data?.data) ? response.data.data : [];
      setRounds(data);
      setError(null);

      if (data.length === 0) {
        console.log("No elimination rounds left, navigating to group stage");
        navigate(`/tournament/${tournamentId}/group-stage`);
      }
    } catch (error) {
      console.error(
        "Failed to reset stage:",
        error.response?.data || error.message
      );
      setError(error.response?.data?.message || "Failed to reset stage");
    }
    setIsReseting(false);
  };

  const CustomSeed = ({ seed, breakpoint }) => {
    const [teamAScore, setTeamAScore] = useState(
      seed.team_a_score != null ? seed.team_a_score : ""
    );
    const [teamBScore, setTeamBScore] = useState(
      seed.team_b_score != null ? seed.team_b_score : ""
    );

    const [isSubmitting, setIsSubmitting] = useState(false); // Local state for each seed

    // Update local state when seed data changes
    useEffect(() => {
      setTeamAScore(seed.team_a_score != null ? seed.team_a_score : "");
      setTeamBScore(seed.team_b_score != null ? seed.team_b_score : "");
    }, [seed.team_a_score, seed.team_b_score]);

    const handleScoreUpdate = async () => {
      if (teamAScore === "" || teamBScore === "" || seed.isEmpty) {
        return;
      }

      setIsSubmitting(true); // Set submitting for this seed only
      try {
        await updateMatchScore(seed.id, teamAScore, teamBScore);
        console.log(`Match ${seed.id} saved successfully`);
      } catch (error) {
        console.error(`Failed to save match ${seed.id}:`, error);
      } finally {
        setIsSubmitting(false); // Reset submitting for this seed
      }
    };

    return (
      <Seed mobileBreakpoint={breakpoint} style={{ fontSize: 12 }}>
        <SeedItem>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              padding: "8px",
              background: "#d1fae5",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <SeedTeam style={{ color: seed.isEmpty ? "gray" : "black" }}>
                {seed.teams[0]?.name || "TBD"}
              </SeedTeam>
              {!seed.isEmpty && (
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={teamAScore}
                  onChange={(e) => setTeamAScore(e.target.value)}
                  style={{
                    width: "40px",
                    height: "24px",
                    padding: "4px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#000",
                  }}
                  placeholder="0"
                />
              )}
              {seed.isEmpty && (
                <div
                  style={{
                    width: "40px",
                    height: "24px",
                    background: "#f0f0f0",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                ></div>
              )}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <SeedTeam style={{ color: seed.isEmpty ? "gray" : "black" }}>
                {seed.teams[1]?.name || "TBD"}
              </SeedTeam>
              {!seed.isEmpty && (
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={teamBScore}
                  onChange={(e) => setTeamBScore(e.target.value)}
                  style={{
                    width: "40px",
                    height: "24px",
                    padding: "4px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#000",
                  }}
                  placeholder="0"
                />
              )}
              {seed.isEmpty && (
                <div
                  style={{
                    width: "40px",
                    height: "24px",
                    background: "#f0f0f0",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                ></div>
              )}
            </div>
            {!seed.isEmpty && (
              <div
                style={{
                  textAlign: "center",
                  marginTop: "4px",
                  display: "flex",
                }}
              >
                <button
                  onClick={handleScoreUpdate}
                  disabled={
                    isSubmitting || teamAScore === "" || teamBScore === ""
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "4px 8px",
                    background:
                      teamAScore === "" || teamBScore === ""
                        ? "#e0e0e0"
                        : "#d1fae5",
                    color:
                      teamAScore === "" || teamBScore === ""
                        ? "#a0a0a0"
                        : "#047857",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "12px",
                    cursor:
                      teamAScore === "" || teamBScore === ""
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  )}
                  {isSubmitting ? "Saving ..." : "Save Score"}
                </button>
              </div>
            )}
          </div>
        </SeedItem>
      </Seed>
    );
  };

  const generateBracketStructure = () => {
    const bracketRounds = [];
    const roundTypes = ["quarter_final", "semi_final", "final"];
    const roundNames = ["Quarter Finals", "Semi Finals", "Final"];

    // Get existing round types from API data
    const existingRoundTypes = rounds.map((round) => round.round_type);

    // Process existing rounds from API data
    rounds.forEach((round) => {
      bracketRounds.push({
        title:
          round.round_name || roundNames[roundTypes.indexOf(round.round_type)],
        seeds: round.matches.map((match) => ({
          id: match.id,
          date: new Date(match.match_datetime).toDateString(),
          teams: [
            { name: match.team_a_name || "TBD" },
            { name: match.team_b_name || "TBD" },
          ],
          team_a_score: match.team_a_score,
          team_b_score: match.team_b_score,
          isEmpty: false, // Real matches from API are never empty
        })),
      });
    });

    // Add placeholder rounds for stages that don't exist yet
    const lastExistingRoundIndex =
      rounds.length > 0
        ? roundTypes.indexOf(rounds[rounds.length - 1].round_type)
        : -1;

    // Add remaining stages as placeholders
    for (let i = lastExistingRoundIndex + 1; i < roundTypes.length; i++) {
      const previousRound = i === 0 ? null : bracketRounds[i - 1] || null;
      const expectedMatches = previousRound
        ? Math.ceil(previousRound.seeds.length / 2)
        : i === 0
        ? 4
        : i === 1
        ? 2
        : 1; // Default: 4 for quarters, 2 for semis, 1 for final

      bracketRounds.push({
        title: roundNames[i],
        seeds: Array.from({ length: expectedMatches }, (_, j) => ({
          id: `placeholder-${roundTypes[i]}-${j}`,
          date: new Date().toDateString(),
          teams: [{ name: "TBD" }, { name: "TBD" }],
          team_a_score: "",
          team_b_score: "",
          isEmpty: true,
        })),
      });
    }

    return bracketRounds;
  };

  // Modified to check current round matches only
  const allMatchesCompleted = () => {
    if (!rounds.length) return false;
    const currentRound = rounds[rounds.length - 1];
    return currentRound.matches.every(
      (match) => match.team_a_score !== null && match.team_b_score !== null
    );
  };

  // Check if we can generate next round (not at final stage)
  const canGenerateNextRound = () => {
    if (!rounds.length) return false;
    const currentRound = rounds[rounds.length - 1];
    return currentRound.round_type !== "final" && allMatchesCompleted();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading elimination brackets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center text-red-600">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (rounds.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold text-emerald-700 mb-4">
          Elimination Brackets
        </h3>
        <div className="text-center text-gray-600">
          <p>
            No elimination brackets available yet. Complete the group stage
            first.
          </p>
        </div>
      </div>
    );
  }

  const bracketStructure = generateBracketStructure();

  return (
    <div className="space-y-6">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h3 className="text-2xl font-bold text-emerald-800 mb-8 text-center">
          🏆 Tournament Bracket
        </h3>
        <Bracket
          rounds={bracketStructure}
          renderSeedComponent={CustomSeed}
          roundTitleComponent={(title, roundIndex) => (
            <div
              style={{
                color: "#047857",
                fontWeight: "bold",
                marginBottom: "16px",
                padding: "0 8px",
                textAlign: "center",
              }}
            >
              <div style={{ marginBottom: "8px" }}>
                <span>{title}</span>
              </div>
              <button
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  background: isReseting == "true" ? "gray" : "#fde68a",
                  color: "#6b7280",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "11px",
                  cursor: "pointer",
                  fontWeight: "normal",
                  transition: "all 0.2s ease",
                }}
                onClick={() =>
                  roundIndex < rounds.length && resetStage(roundIndex)
                }
                onMouseEnter={(e) => {
                  e.target.style.background = "#f3f4f6";
                  e.target.style.color = "#374151";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "#fde68a";
                  e.target.style.color = "#6b7280";
                }}
                title={`Reset ${title} stage`}
                disabled={isReseting}
              >
                <span style={{ fontSize: "12px" }}>↻</span>
                {isReseting ? "Reseting ..." : "Reset Stage"}
              </button>
            </div>
          )}
          bracketClassName="custom-bracket"
        />

        {/* Generate Next Round button - only shows when all matches completed and not final */}
        {canGenerateNextRound() && (
          <div className="text-center mt-6">
            <button
              disabled={isGenerating}
              onClick={generateNextRound}
              style={{ display: "flex", margin: "auto" }}
              className={`px-6 py-3 rounded-lg text-sm font-semibold transition-colors shadow-md
  ${
    isGenerating
      ? "bg-gray-400 text-white cursor-not-allowed"
      : "bg-emerald-600 text-white hover:bg-emerald-700"
  }
`}
            >
              {isGenerating && (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              )}
              {isGenerating == false ? "Generate Next Round" : "Generating ..."}
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h4 className="text-lg font-semibold text-emerald-700 mb-6">
          🏆 Tournament Progress
        </h4>

        {/* Tournament Flow Visualization */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            {[
              "Group Stage",
              "Quarter Finals",
              "Semi Finals",
              "Final",
              "Champion",
            ].map((stage, index) => {
              const isCompleted =
                index === 0 ||
                (rounds.length > 0 &&
                  index === 1 &&
                  rounds.some((r) => r.round_type === "quarter_final")) ||
                (index === 2 &&
                  rounds.some((r) => r.round_type === "semi_final")) ||
                (index === 3 && rounds.some((r) => r.round_type === "final")) ||
                (index === 4 &&
                  rounds.some(
                    (r) =>
                      r.round_type === "final" &&
                      r.matches.every(
                        (m) =>
                          m.team_a_score !== null && m.team_b_score !== null
                      )
                  ));

              const isCurrent =
                (index === 1 &&
                  rounds.length > 0 &&
                  rounds[rounds.length - 1].round_type === "quarter_final") ||
                (index === 2 &&
                  rounds.length > 0 &&
                  rounds[rounds.length - 1].round_type === "semi_final") ||
                (index === 3 &&
                  rounds.length > 0 &&
                  rounds[rounds.length - 1].round_type === "final") ||
                (index === 4 &&
                  rounds.length > 0 &&
                  rounds[rounds.length - 1].round_type === "final" &&
                  rounds[rounds.length - 1].matches.every(
                    (m) => m.team_a_score !== null && m.team_b_score !== null
                  ));

              return (
                <div
                  key={stage}
                  className="flex flex-col items-center relative"
                >
                  {/* Stage Circle */}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                      isCompleted
                        ? "bg-emerald-500 text-white border-emerald-500 shadow-lg"
                        : isCurrent
                        ? "bg-yellow-400 text-white border-yellow-400 shadow-lg animate-pulse"
                        : "bg-gray-200 text-gray-500 border-gray-300"
                    }`}
                  >
                    {isCompleted ? "✓" : index + 1}
                  </div>

                  {/* Stage Label */}
                  <span
                    className={`mt-2 text-xs font-medium text-center px-2 ${
                      isCompleted
                        ? "text-emerald-600"
                        : isCurrent
                        ? "text-yellow-600 font-bold"
                        : "text-gray-500"
                    }`}
                  >
                    {stage}
                  </span>

                  {/* Connection Line */}
                  {index < 4 && (
                    <div
                      className={`absolute top-6 left-12 w-45 h-0.5 ${
                        isCompleted ? "bg-emerald-500" : "bg-gray-300"
                      } hidden sm:block`}
                    ></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Teams Remaining */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700">
                Teams Left
              </span>
              <span className="text-xl">👥</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {rounds.length === 0
                ? 8
                : rounds[rounds.length - 1].round_type === "quarter_final"
                ? 8
                : rounds[rounds.length - 1].round_type === "semi_final"
                ? 4
                : rounds[rounds.length - 1].round_type === "final"
                ? 2
                : 1}
            </div>
            <div className="text-xs text-blue-500 mt-1">
              {rounds.length === 0
                ? "Ready to compete"
                : rounds[rounds.length - 1].round_type === "final" &&
                  rounds[rounds.length - 1].matches.every(
                    (m) => m.team_a_score !== null && m.team_b_score !== null
                  )
                ? "Tournament Complete!"
                : "Still competing"}
            </div>
          </div>

          {/* Current Round Progress */}
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 rounded-xl border border-emerald-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-emerald-700">
                Round Progress
              </span>
              <span className="text-xl">⚽</span>
            </div>
            <div className="text-2xl font-bold text-emerald-600">
              {rounds.length === 0
                ? "0/0"
                : `${
                    rounds[rounds.length - 1].matches.filter(
                      (m) => m.team_a_score !== null && m.team_b_score !== null
                    ).length
                  }/${rounds[rounds.length - 1].matches.length}`}
            </div>
            <div className="text-xs text-emerald-500 mt-1">
              Matches completed
            </div>
          </div>

          {/* Overall Tournament Progress */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-purple-700">
                Tournament
              </span>
              <span className="text-xl">📊</span>
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {Math.round(
                rounds.length === 0
                  ? 0
                  : (rounds.reduce(
                      (total, round) =>
                        total +
                        round.matches.filter(
                          (m) =>
                            m.team_a_score !== null && m.team_b_score !== null
                        ).length,
                      0
                    ) /
                      rounds.reduce(
                        (total, round) => total + round.matches.length,
                        0
                      )) *
                      100
              )}
              %
            </div>
            <div className="text-xs text-purple-500 mt-1">Overall progress</div>
          </div>

          {/* Current Stage */}
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-amber-700">
                Current Stage
              </span>
              <span className="text-xl">🎯</span>
            </div>
            <div className="text-lg font-bold text-amber-600">
              {rounds.length === 0
                ? "Groups"
                : rounds[rounds.length - 1].round_name ||
                  (rounds[rounds.length - 1].round_type === "quarter_final"
                    ? "Quarters"
                    : rounds[rounds.length - 1].round_type === "semi_final"
                    ? "Semis"
                    : rounds[rounds.length - 1].round_type === "final"
                    ? "Final"
                    : "Unknown")}
            </div>
            <div className="text-xs text-amber-500 mt-1">
              {allMatchesCompleted() &&
              rounds[rounds.length - 1].round_type !== "final"
                ? "Ready for next!"
                : rounds[rounds.length - 1].round_type === "final" &&
                  allMatchesCompleted()
                ? "Champions!"
                : "In progress"}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Tournament Completion</span>
            <span>
              {Math.round(
                rounds.length === 0
                  ? 0
                  : (rounds.reduce(
                      (total, round) =>
                        total +
                        round.matches.filter(
                          (m) =>
                            m.team_a_score !== null && m.team_b_score !== null
                        ).length,
                      0
                    ) /
                      rounds.reduce(
                        (total, round) => total + round.matches.length,
                        0
                      )) *
                      100
              )}
              %
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${Math.round(
                  rounds.length === 0
                    ? 0
                    : (rounds.reduce(
                        (total, round) =>
                          total +
                          round.matches.filter(
                            (m) =>
                              m.team_a_score !== null && m.team_b_score !== null
                          ).length,
                        0
                      ) /
                        rounds.reduce(
                          (total, round) => total + round.matches.length,
                          0
                        )) *
                        100
                )}%`,
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EliminationStage;
