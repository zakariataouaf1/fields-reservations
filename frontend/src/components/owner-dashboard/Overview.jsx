import React, { useEffect } from "react";
import { useOwnerDashboard } from "../../context/OwnerDashboardContext";
import { DollarSign, Trophy, Calendar, Clock } from "lucide-react";

export default function Overview() {
  const {
    overviewData,
    loading,
    error,
    getTotalRevenue,
    getTotalMatches,
    getTotalMatchesThisMonth,
    getNumberPendingMatchesToStore,
  } = useOwnerDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mx-6 mt-8">
        <div className="flex items-center">
          <div className="w-5 h-5 text-red-500 mr-3">⚠</div>
          <h3 className="text-red-800 font-medium">Error Loading Dashboard</h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  if (!overviewData) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mx-6 mt-8">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-500 text-xl">📊</span>
          </div>
          <h3 className="text-gray-800 font-medium mb-2">No Data Available</h3>
          <p className="text-gray-600">
            Dashboard data will appear here once available.
          </p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Revenue",
      value: `${getTotalRevenue()}`,
      icon: DollarSign,
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-700",
      borderColor: "border-emerald-200",
    },
    {
      title: "Total Matches",
      value: getTotalMatches(),
      icon: Trophy,
      bgColor: "bg-white",
      textColor: "text-gray-700",
      borderColor: "border-gray-200",
    },
    {
      title: "Current Month Matches",
      value: getTotalMatchesThisMonth(),
      icon: Calendar,
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-700",
      borderColor: "border-emerald-200",
    },
    {
      title: "Pending Data Entry",
      value: `${getNumberPendingMatchesToStore()} match${
        getNumberPendingMatchesToStore() !== 1 ? "es" : ""
      }`,
      icon: Clock,
      bgColor: "bg-white",
      textColor: "text-gray-700",
      borderColor: "border-gray-200",
    },
  ];

  return (
    <div className="px-6 py-8">
      {/* Header */}
      <div className="mb-8 bg-white border border-gray-200 rounded-xl p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Dashboard Overview
        </h1>
        <p className="text-gray-600">
          Monitor your business performance and key metrics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`${stat.bgColor} ${stat.borderColor} border rounded-xl p-6 transition-all duration-200 hover:shadow-lg hover:scale-105`}
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className={`w-12 h-12 ${
                  stat.bgColor === "bg-white" ? "bg-emerald-100" : "bg-white"
                } rounded-lg flex items-center justify-center`}
              >
                <stat.icon className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  {stat.title}
                </p>
              </div>
            </div>
            <div className="mt-2">
              <p className={`text-2xl font-bold ${stat.textColor}`}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
