import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Home,
  BarChart3,
  Users,
  FileText,
  Settings,
  ChevronDown,
  ChevronRight,
  TestTube,
  Swords,
  Trophy,
} from "lucide-react";
import { useAuth } from "../context/authContext";

export default function OwnerLayout() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const toggleDropdown = (itemId) => {
    setOpenDropdown(openDropdown === itemId ? null : itemId);
  };
  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  });

  const isMatchesDropdownOpen = openDropdown === "matches";
  const isTestDropdownOpen = openDropdown === "test";

  return (
    <div className="flex h-screen">
      {/* Fixed Sidebar */}
      <div className="w-72 flex-shrink-0 bg-white border-r border-gray-200 shadow-sm">
        <div className="px-6 py-8 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
              <div className="w-5 h-5 bg-white rounded"></div>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">KickItNow</h1>
              <p className="text-sm text-gray-500">Owner Pitch Panel</p>
            </div>
          </div>
        </div>

        <nav className="px-4 py-6">
          <ul className="space-y-1">
            {/* Overview */}
            <li>
              <NavLink
                to="/owner-dashboard"
                end
                className={({ isActive }) =>
                  `w-full flex items-center justify-between px-4 py-3 text-left rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <div className="flex items-center space-x-3">
                    <Home
                      size={20}
                      className={isActive ? "text-white" : "text-gray-500"}
                    />
                    <span className="text-sm">Overview</span>
                  </div>
                )}
              </NavLink>
            </li>

            {/* My Pitches */}
            <li>
              <NavLink
                to="/owner-dashboard/my-pitches"
                className={({ isActive }) =>
                  `w-full flex items-center justify-between px-4 py-3 text-left rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <div className="flex items-center space-x-3">
                    <FileText
                      size={20}
                      className={isActive ? "text-white" : "text-gray-500"}
                    />
                    <span className="text-sm">My Pitches</span>
                  </div>
                )}
              </NavLink>
            </li>

            {/* Matches with dropdown */}
            <li>
              <button
                onClick={() => toggleDropdown("matches")}
                className="w-full flex items-center justify-between px-4 py-3 text-left rounded-lg font-medium transition-all duration-200 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                <div className="flex items-center space-x-3">
                  <Swords size={20} className="text-gray-500" />
                  <span className="text-sm">Matches</span>
                </div>
                <div className="transition-transform duration-200">
                  {isMatchesDropdownOpen ? (
                    <ChevronDown size={16} className="text-gray-400" />
                  ) : (
                    <ChevronRight size={16} className="text-gray-400" />
                  )}
                </div>
              </button>

              {/* Matches Dropdown */}
              <div
                className={`ml-6 mt-1 space-y-1 overflow-hidden transition-all duration-300 ${
                  isMatchesDropdownOpen
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <NavLink
                  to="/owner-dashboard/upcoming-matches/"
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-emerald-500 font-medium"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  Upcoming Matches
                </NavLink>
                <NavLink
                  to="/owner-dashboard/completed-matches/"
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-emerald-500 font-medium"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  Completed Matches
                </NavLink>
                <NavLink
                  to="/owner-dashboard/pending-matches/"
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-emerald-500 font-medium"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  Pending Entry Data
                </NavLink>
              </div>
            </li>

            {/* Test dropdown */}
            <li>
              <button
                onClick={() => toggleDropdown("test")}
                className="w-full flex items-center justify-between px-4 py-3 text-left rounded-lg font-medium transition-all duration-200 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                <div className="flex items-center space-x-3">
                  <TestTube size={20} className="text-gray-500" />
                  <span className="text-sm">Manage Tournaments</span>
                </div>
                <div className="transition-transform duration-200">
                  {isTestDropdownOpen ? (
                    <ChevronDown size={16} className="text-gray-400" />
                  ) : (
                    <ChevronRight size={16} className="text-gray-400" />
                  )}
                </div>
              </button>

              {/* Test Dropdown */}
              <div
                className={`ml-6 mt-1 space-y-1 overflow-hidden transition-all duration-300 ${
                  isTestDropdownOpen
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <NavLink
                  to="/owner-dashboard/tournaments"
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-emerald-500 font-medium"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  List Tournaments
                </NavLink>
                <NavLink
                  to="/owner-dashboard/create-tournament/"
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-emerald-500 font-medium"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  Create Tournament
                </NavLink>

                <NavLink
                  to="/test/option-3"
                  className={({ isActive }) =>
                    `block w-full text-left px-4 py-2 text-sm rounded-md transition-colors duration-150 ${
                      isActive
                        ? "text-white bg-emerald-500 font-medium"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`
                  }
                >
                  Test Option 3
                </NavLink>
              </div>
            </li>

            {/* Create Tournament */}
            <li>
              <NavLink
                to="/owner-dashboard/create-tournaments/"
                className={({ isActive }) =>
                  `w-full flex items-center justify-between px-4 py-3 text-left rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <div className="flex items-center space-x-3">
                    <Trophy
                      size={20}
                      className={isActive ? "text-white" : "text-gray-500"}
                    />
                    <span className="text-sm">Tournaments</span>
                  </div>
                )}
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <Outlet />
      </div>
    </div>
  );
}
