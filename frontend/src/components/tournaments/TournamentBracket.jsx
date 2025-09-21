import React, { useState, useEffect } from "react";
import { useTournament } from "../../context/TournamentContext";
import tournamentApi from "../../services/tournaments/tournamentApi";
import { Bracket, Seed, SeedItem, SeedTeam } from "react-brackets";
import { LoaderCircle } from "lucide-react";

const TournamentBracket = () => {
  const {
    tournament,
    loading: contextLoading,
    error: contextError,
  } = useTournament();
  const [rounds, setRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBracketData = async () => {
      if (!tournament?.id || isNaN(tournament.id)) {
        setError("Invalid tournament ID");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await tournamentApi.getPublicEliminationStageData(
          tournament.id
        );
        const data = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        setRounds(data);
        setLoading(false);
      } catch (error) {
        setError(error || "Failed to load bracket data");
        setLoading(false);
      }
    };

    if (!contextLoading && !contextError) {
      fetchBracketData();
    }
  }, [tournament?.id, contextLoading, contextError]);

  const generateBracketStructure = () => {
    const roundTypes = ["round_of_16", "quarter_final", "semi_final", "final"];
    const roundNames = [
      "Round of 16",
      "Quarter Finals",
      "Semi Finals",
      "Final",
    ];

    const bracketRounds = rounds
      .filter((round) => round.round_type !== "group_stage")
      .map((round) => ({
        title:
          round.round_name ||
          roundNames[roundTypes.indexOf(round.round_type)] ||
          "Unknown Round",
        seeds: round.matches.map((match) => ({
          id: match.id,
          date: new Date(match.match_datetime).toDateString(),
          teams: [
            { name: match.team_a_name || "TBD" },
            { name: match.team_b_name || "TBD" },
          ],
          team_a_score: match.team_a_score != null ? match.team_a_score : "",
          team_b_score: match.team_b_score != null ? match.team_b_score : "",
          isEmpty: !match.team_a_id || !match.team_b_id,
        })),
      }));

    const currentRoundIndex =
      rounds.length > 0
        ? roundTypes.indexOf(rounds[rounds.length - 1].round_type)
        : -1;
    roundTypes.forEach((type, index) => {
      if (index > currentRoundIndex && index < roundTypes.length) {
        const expectedMatches =
          index === 0 ? 8 : index === 1 ? 4 : index === 2 ? 2 : 1;
        bracketRounds.push({
          title: roundNames[index],
          seeds: Array.from({ length: expectedMatches }, (_, j) => ({
            id: `placeholder-${type}-${j}`,
            date: new Date().toDateString(),
            teams: [{ name: "TBD" }, { name: "TBD" }],
            team_a_score: "",
            team_b_score: "",
            isEmpty: true,
          })),
        });
      }
    });

    return bracketRounds;
  };

  const getTeamsLeft = () => {
    if (rounds.length === 0) return tournament?.max_teams || 16;
    const lastRound = rounds[rounds.length - 1];
    return lastRound.round_type === "round_of_16"
      ? 16
      : lastRound.round_type === "quarter_final"
      ? 8
      : lastRound.round_type === "semi_final"
      ? 4
      : lastRound.round_type === "final"
      ? 2
      : 1;
  };

  const getRoundProgress = () => {
    if (rounds.length === 0) return "0/0";
    const lastRound = rounds[rounds.length - 1];
    const completed = lastRound.matches.filter(
      (m) => m.team_a_score != null && m.team_b_score != null
    ).length;
    return `${completed}/${lastRound.matches.length}`;
  };

  const getTournamentProgress = () => {
    if (rounds.length === 0) return 0;
    const totalMatches = rounds.reduce(
      (total, round) => total + round.matches.length,
      0
    );
    const completedMatches = rounds.reduce(
      (total, round) =>
        total +
        round.matches.filter(
          (m) => m.team_a_score != null && m.team_b_score != null
        ).length,
      0
    );
    return Math.round((completedMatches / totalMatches) * 100);
  };

  const getCurrentStage = () => {
    if (rounds.length === 0) return "Round of 16";
    const lastRound = rounds[rounds.length - 1];
    return (
      lastRound.round_name ||
      (lastRound.round_type === "round_of_16"
        ? "Round of 16"
        : lastRound.round_type === "quarter_final"
        ? "Quarters"
        : lastRound.round_type === "semi_final"
        ? "Semis"
        : lastRound.round_type === "final"
        ? "Final"
        : "Unknown")
    );
  };

  const CustomSeed = ({ seed, breakpoint }) => {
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
              <div
                className="w-8 h-8 rounded-full mr-3 flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: "#007A55" }}
              >
                {seed.teams[0]?.name !== "TBD"
                  ? seed.teams[0].name.slice(0, 2).toUpperCase()
                  : "TB"}
              </div>
              <SeedTeam
                style={{ color: seed.isEmpty ? "gray" : "black", flex: 1 }}
              >
                {seed.teams[0]?.name || "TBD"}
              </SeedTeam>
              <div
                style={{
                  width: "40px",
                  height: "24px",
                  padding: "4px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  textAlign: "center",
                  fontSize: "12px",
                  color: "#000",
                  background: seed.isEmpty ? "#f0f0f0" : "white",
                }}
              >
                {seed.team_a_score || "0"}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                className="w-8 h-8 rounded-full mr-3 flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: "#007A55" }}
              >
                {seed.teams[1]?.name !== "TBD"
                  ? seed.teams[1].name.slice(0, 2).toUpperCase()
                  : "TB"}
              </div>
              <SeedTeam
                style={{ color: seed.isEmpty ? "gray" : "black", flex: 1 }}
              >
                {seed.teams[1]?.name || "TBD"}
              </SeedTeam>
              <div
                style={{
                  width: "40px",
                  height: "24px",
                  padding: "4px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  textAlign: "center",
                  fontSize: "12px",
                  color: "#000",
                  background: seed.isEmpty ? "#f0f0f0" : "white",
                }}
              >
                {seed.team_b_score || "0"}
              </div>
            </div>
          </div>
        </SeedItem>
      </Seed>
    );
  };

  if (loading || contextLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#007A55]" />
        <span className="ml-2 text-gray-700">
          Loading tournament bracket...
        </span>
      </div>
    );
  }

  if (rounds.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Elimination Brackets
        </h3>
        <div className="flex items-center justify-center bg-gray-100 rounded-md p-4">
          <svg
            className="w-5 h-5 text-gray-500 mr-2 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"
            />
          </svg>
          <p className="text-sm text-gray-600">
            Tournament bracket has not been generated yet.
          </p>
        </div>
      </div>
    );
  }

  if (error || contextError || !tournament) {
    return (
      <div className="p-6 text-center ">
        {error || contextError || "Failed to load tournament bracket"}
      </div>
    );
  }

  const bracketStructure = generateBracketStructure();

  return (
    <div className="space-y-6">
      <div className="">
        <h3 className="text-2xl font-bold text-[#007A55] mb-8 text-center">
          🏆 Tournament Bracket
        </h3>
        <div className="relative max-w-full overflow-x-auto scroll-smooth scrollbar-thin scrollbar-thumb-[#007A55] scrollbar-track-gray-200">
          <Bracket
            rounds={bracketStructure}
            renderSeedComponent={CustomSeed}
            roundTitleComponent={(title) => (
              <div
                style={{
                  color: "#007A55",
                  fontWeight: "bold",
                  marginBottom: "16px",
                  padding: "0 8px",
                  textAlign: "center",
                }}
              >
                {title}
              </div>
            )}
            bracketClassName="custom-bracket"
            mobileBreakpoint={0}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h4 className="text-lg font-semibold text-[#007A55] mb-6">
          🏆 Tournament Progress
        </h4>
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
                (index === 1 &&
                  rounds.some((r) => r.round_type === "quarter_final")) ||
                (index === 2 &&
                  rounds.some((r) => r.round_type === "semi_final")) ||
                (index === 3 && rounds.some((r) => r.round_type === "final")) ||
                (index === 4 &&
                  rounds.some(
                    (r) =>
                      r.round_type === "final" &&
                      r.matches.every(
                        (m) => m.team_a_score != null && m.team_b_score != null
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
                    (m) => m.team_a_score != null && m.team_b_score != null
                  ));
              return (
                <div
                  key={stage}
                  className="flex flex-col items-center relative"
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                      isCompleted
                        ? "bg-[#007A55] text-white border-[#007A55] shadow-lg"
                        : isCurrent
                        ? "bg-yellow-400 text-white border-yellow-400 shadow-lg animate-pulse"
                        : "bg-gray-200 text-gray-500 border-gray-300"
                    }`}
                  >
                    {isCompleted ? "✓" : index + 1}
                  </div>
                  <span
                    className={`mt-2 text-xs font-medium text-center px-2 ${
                      isCompleted
                        ? "text-[#007A55]"
                        : isCurrent
                        ? "text-yellow-600 font-bold"
                        : "text-gray-500"
                    }`}
                  >
                    {stage}
                  </span>
                  {index < 4 && (
                    <div
                      className={`absolute top-6 left-12 w-45 h-0.5 ${
                        isCompleted ? "bg-[#007A55]" : "bg-gray-300"
                      } hidden sm:block`}
                    ></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-700">
                Teams Left
              </span>
              <span className="text-xl">👥</span>
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {getTeamsLeft()}
            </div>
            <div className="text-xs text-blue-500 mt-1">
              {rounds.length === 0
                ? "Ready to compete"
                : rounds[rounds.length - 1].round_type === "final" &&
                  rounds[rounds.length - 1].matches.every(
                    (m) => m.team_a_score != null && m.team_b_score != null
                  )
                ? "Tournament Complete!"
                : "Still competing"}
            </div>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 rounded-xl border border-emerald-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-[#007A55]">
                Round Progress
              </span>
              <span className="text-xl">⚽</span>
            </div>
            <div className="text-2xl font-bold text-[#007A55]">
              {getRoundProgress()}
            </div>
            <div className="text-xs text-[#007A55] mt-1">Matches completed</div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-purple-700">
                Tournament
              </span>
              <span className="text-xl">📊</span>
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {getTournamentProgress()}%
            </div>
            <div className="text-xs text-purple-500 mt-1">Overall progress</div>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-amber-700">
                Current Stage
              </span>
              <span className="text-xl">🎯</span>
            </div>
            <div className="text-lg font-bold text-amber-600">
              {getCurrentStage()}
            </div>
            <div className="text-xs text-amber-500 mt-1">
              {rounds.length === 0
                ? "Awaiting start"
                : rounds[rounds.length - 1].round_type === "final" &&
                  rounds[rounds.length - 1].matches.every(
                    (m) => m.team_a_score != null && m.team_b_score != null
                  )
                ? "Champions!"
                : "In progress"}
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Tournament Completion</span>
            <span>{getTournamentProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-[#007A55] to-[#007A55] h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${getTournamentProgress()}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentBracket;
