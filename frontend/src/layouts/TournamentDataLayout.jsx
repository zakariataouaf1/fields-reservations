import React, { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  useParams,
  useLocation,
  useNavigate,
} from "react-router-dom";
import ownerDashboardApi from "../services/owner-dashboard/ownerDashboardApi";

const TournamentDataLayout = () => {
  const { tournamentId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [hasGroupStage, setHasGroupStage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTournamentDetails = async () => {
      if (!tournamentId || isNaN(tournamentId)) {
        setError("Invalid tournament ID");
        setLoading(false);
        console.error("Invalid tournamentId:", tournamentId);
        return;
      }

      try {
        setLoading(true);
        const response = await ownerDashboardApi.getTournamentDetails(
          tournamentId
        );
        const groupStageStatus = response.data?.data?.has_group_stage ?? false;
        console.log("API Response:", response.data);
        console.log(
          "Extracted has_group_stage:",
          response.data?.data?.has_group_stage
        );
        console.log("Final groupStageStatus:", groupStageStatus);
        setHasGroupStage(groupStageStatus);
        setLoading(false);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load tournament details"
        );
        console.error("API Error:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    fetchTournamentDetails();
  }, [tournamentId]);

  // Redirect to elimination stage if hasGroupStage is false and on base tournament route
  useEffect(() => {
    if (
      hasGroupStage === false &&
      location.pathname === `/owner-dashboard/tournaments/${tournamentId}`
    ) {
      navigate(
        `/owner-dashboard/tournaments/${tournamentId}/elimination-stage`
      );
    }
  }, [hasGroupStage, location.pathname, tournamentId, navigate]);

  // Determine current stage based on pathname
  const getCurrentStage = () => {
    const path = location.pathname;
    if (path.includes("elimination-stage")) return "eliminations";
    if (path.includes("winner")) return "winner";
    if (path.includes("players-stats")) return "group-stage";
    return "group-stage";
  };

  const currentStage = getCurrentStage();

  const Timeline = () => {
    // Define all possible stages
    const allStages = [
      {
        id: "group-stage",
        label: "Group Stage",
        icon: "⚽",
        path: `/owner-dashboard/tournaments/${tournamentId}`,
      },
      {
        id: "eliminations",
        label: "Eliminations",
        icon: "🏆",
        path: `/owner-dashboard/tournaments/${tournamentId}/elimination-stage`,
      },
      {
        id: "winner",
        label: "Winner",
        icon: "👑",
        path: `/owner-dashboard/tournaments/${tournamentId}/winner`,
      },
    ];

    // Filter stages based on hasGroupStage
    const stages =
      hasGroupStage === false
        ? allStages.filter((stage) => stage.id !== "group-stage")
        : allStages;

    console.log(
      "Timeline - hasGroupStage:",
      hasGroupStage,
      "stages:",
      stages.map((s) => s.id)
    );

    const getStageStatus = (stageId) => {
      if (stageId === "group-stage") {
        return currentStage === stageId ? "active" : "completed";
      }
      if (stageId === "eliminations") {
        return currentStage === stageId ? "active" : "upcoming";
      }
      if (stageId === "winner") {
        return currentStage === stageId ? "active" : "upcoming";
      }
      return "upcoming";
    };

    return (
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-2xl font-semibold text-emerald-700 mb-6 text-center">
          Tournament Timeline
        </h2>
        <div className="flex items-center justify-center">
          {stages.map((stage, index) => {
            const status = getStageStatus(stage.id);

            return (
              <div key={stage.id} className="flex items-center">
                <NavLink
                  to={stage.path}
                  className={`flex flex-col items-center p-4 rounded-lg font-semibold transition-all duration-300 ${
                    status === "active"
                      ? "bg-emerald-600 text-white shadow-lg transform scale-105"
                      : status === "completed"
                      ? "bg-green-100 text-green-700 hover:bg-green-200"
                      : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 cursor-pointer"
                  }`}
                >
                  <div className="text-2xl mb-2">{stage.icon}</div>
                  <div className="text-sm font-medium">{stage.label}</div>
                  {status === "completed" && (
                    <div className="text-xs mt-1 text-green-600">
                      ✓ Complete
                    </div>
                  )}
                </NavLink>

                {index < stages.length - 1 && (
                  <div
                    className={`w-24 h-0.5 mx-6 ${
                      getStageStatus(stages[index + 1].id) === "completed" ||
                      (index === 0 && status === "completed")
                        ? "bg-green-400"
                        : "bg-gray-300"
                    }`}
                  ></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Title First */}
        <h1 className="text-4xl font-bold text-center text-emerald-800 mb-8">
          Tournament Manager
        </h1>

        {/* Timeline */}
        <Timeline />

        {/* Navigation for Group Stage and Player Stats - Show if hasGroupStage is true or null (loading) */}
        {console.log(
          "hasGroupStage value:",
          hasGroupStage,
          "type:",
          typeof hasGroupStage
        )}
        {hasGroupStage !== false && (
          <div className="bg-white rounded-lg shadow-lg p-4 mb-8">
            <div className="flex justify-center">
              <div className="flex space-x-4">
                <NavLink
                  to={`/owner-dashboard/tournaments/${tournamentId}`}
                  end
                  className={({ isActive }) =>
                    `px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-md"
                        : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    }`
                  }
                >
                  Group Stage
                </NavLink>
                <NavLink
                  to={`/owner-dashboard/tournaments/${tournamentId}/players-stats`}
                  className={({ isActive }) =>
                    `px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-emerald-600 text-white shadow-md"
                        : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    }`
                  }
                >
                  Player Stats
                </NavLink>
              </div>
            </div>
          </div>
        )}

        {/* Content from child routes */}
        <Outlet />
      </div>
    </div>
  );
};

export default TournamentDataLayout;
