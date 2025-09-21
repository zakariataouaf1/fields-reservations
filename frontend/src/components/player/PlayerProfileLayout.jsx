import React, { useEffect, useState } from "react";
import {
  Star,
  Trophy,
  TrendingUp,
  Award,
  Clock,
  Target,
  MapPin,
  Zap,
  User,
  Weight,
  Navigation,
  Activity,
  Link,
  MessageSquare,
} from "lucide-react";
import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { usePlayerProfile } from "../../context/PlayerProfileContext";
export default function PlayerProfileLayout() {
  const { profile, loading, error, fetchPlayerOverview } = usePlayerProfile();
  const navigate = useNavigate(); // For navigation to chat

  const [activeTab, setActiveTab] = useState("overview");
  const { userName } = useParams();

  useEffect(() => {
    if (userName) {
      fetchPlayerOverview(userName);
    }
  }, [userName, fetchPlayerOverview]);

  const calculateAge = (birthDate) => {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const hasHadBirthdayThisYear =
      today.getMonth() > birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() >= birth.getDate());

    if (!hasHadBirthdayThisYear) {
      age--;
    }

    return age;
  };

  const handleMessageClick = () => {
    if (!profile?.user_info?.id) {
      console.error("Cannot start chat: profile.user_info.id is undefined", {
        profile,
      });
      toast.error("Unable to start chat. Profile data is not loaded.");
      return;
    }
    navigate(`/chat/${profile.user_info.id}`);
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-t-4 border-emerald-500">
          <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-4 lg:space-y-0 lg:space-x-6">
            {/* Profile Image */}
            <div className="flex-shrink-0">
              <img
                src={
                  "http://localhost:8000/storage/" + profile?.user_info.photo
                }
                alt={profile?.user_info.name}
                className="w-48 h-48 rounded-full object-cover border-4 border-emerald-200 shadow-lg"
              />
            </div>

            {/* Player Info */}
            <div className="flex-1 text-center lg:text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {profile?.user_info.username}
                <button
                  onClick={handleMessageClick}
                  className="p-2 rounded-full text-emerald-600 hover:bg-emerald-100 transition-colors"
                  title="Message this player"
                  disabled={loading || !profile?.user_info?.id} // Disable if loading or no ID
                >
                  <MessageSquare className="w-6 h-6" />
                </button>
              </h1>

              <div className="flex items-center justify-center lg:justify-start space-x-4 mb-3">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                  {profile?.user_info.position}
                </span>

                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  {profile?.user_info.specific_position}
                </span>
              </div>
              <div className="flex items-center justify-center lg:justify-start space-x-2 mb-4 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">
                  {profile?.user_info.nationality_code}
                </span>
                <span className="text-sm">
                  • Joined{" "}
                  {profile?.user_info &&
                    new Date(profile.user_info.created_at).toLocaleDateString(
                      "en-US",
                      {
                        month: "long",
                        day: "numeric",
                      }
                    )}
                </span>
              </div>

              {/* Personal Info instead of Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-emerald-50 rounded-lg">
                  <div className="flex items-center justify-center mb-1">
                    <User className="w-5 h-5 text-emerald-600" />
                  </div>
                  <p className="text-lg font-bold text-emerald-600">
                    {profile?.user_info.height}
                  </p>
                  <p className="text-sm text-gray-600">Height</p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-center mb-1">
                    <Weight className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-lg font-bold text-blue-600">
                    {profile?.user_info.weight}
                  </p>
                  <p className="text-sm text-gray-600">Weight</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-center mb-1">
                    <Navigation className="w-5 h-5 text-purple-600" />
                  </div>
                  <p className="text-lg font-bold text-purple-600">
                    {profile?.user_info.preferred_foot}
                  </p>
                  <p className="text-sm text-gray-600">Preferred Foot</p>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center justify-center mb-1">
                    <Activity className="w-5 h-5 text-orange-600" />
                  </div>
                  <p className="text-lg font-bold text-orange-600">
                    {profile?.user_info?.birth_date && (
                      <p>Age: {calculateAge(profile.user_info.birth_date)}</p>
                    )}
                  </p>
                  <p className="text-sm text-gray-600">Age</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="flex border-b border-gray-200">
            {["overview", "matches", "reviews", "stats", "achievements"].map(
              (tab) => (
                <NavLink
                  key={tab}
                  to={
                    tab == "overview"
                      ? `/players/${userName}`
                      : `/players/${userName}/${tab}`
                  }
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 text-sm font-medium capitalize transition-colors ${
                    activeTab === tab
                      ? "text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  {tab}
                </NavLink>
              )
            )}
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
