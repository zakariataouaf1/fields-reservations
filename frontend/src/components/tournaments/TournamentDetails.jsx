import React, { useState } from "react";
import {
  Calendar,
  Trophy,
  Users,
  MapPin,
  Clock,
  CheckCircle,
  Play,
  Flag,
} from "lucide-react";

const Banner = () => {
  const [activeContent, setActiveContent] = useState("General Info");

  const menuItems = [
    { name: "General Info", content: "General Info", icon: Trophy },
    { name: "Rules", content: "Tournament Rules", icon: Calendar },
    { name: "Map Pool", content: "Map Pool Information", icon: MapPin },
    { name: "Teams", content: "Registered Teams", icon: Users },
    { name: "Bracket", content: "Tournament Bracket", icon: Flag },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Banner Image - keeping original structure */}
      <div className="relative">
        <img
          src="../../../public/image1.jpeg"
          alt="Banner"
          className="w-full h-64 object-cover rounded-t"
        />
        <div className=""></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h1 className="text-5xl font-bold mb-4">CHAMPIONSHIP 2024</h1>
            <p className="text-xl">Prize Pool: $50,000</p>
          </div>
        </div>
      </div>

      {/* Timeline - simplified and clean */}
      <div className="py-8" style={{ backgroundColor: "#007A55" }}>
        <div className="container mx-auto flex justify-around text-white">
          <div className="text-center">
            <p className="font-bold text-lg mb-2">Sign Up</p>
            <p className="text-sm opacity-90">15 Aug at 11:00</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg mb-2">Registration End</p>
            <p className="text-sm opacity-90">20 Aug at 12:00</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg mb-2">Tournament Start</p>
            <p className="text-sm opacity-90">25 Aug at 14:00</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg mb-2">Finished</p>
            <p className="text-sm opacity-90">27 Aug at 18:00</p>
          </div>
        </div>
      </div>

      {/* Menu and Content */}
      <div className="container mx-auto py-8 flex">
        {/* Menu - no scaling, clean design */}
        <div className="w-1/4 pr-6">
          <ul className="space-y-3">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={index}>
                  <button
                    className={`w-full text-left py-3 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-3 ${
                      activeContent === item.content
                        ? "text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                    }`}
                    style={{
                      backgroundColor:
                        activeContent === item.content ? "#007A55" : undefined,
                    }}
                    onClick={() => setActiveContent(item.content)}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Content */}
        <div className="w-3/4 p-6 bg-gray-100 rounded-lg">
          <h2 className="text-2xl font-bold mb-4" style={{ color: "#007A55" }}>
            {activeContent}
          </h2>

          <div className="text-gray-700">
            {activeContent === "General Info" && (
              <div>
                <p className="mb-4">
                  Welcome to the Championship 2024! This is a premier esports
                  tournament featuring the best teams from around the world
                  competing for glory and a substantial prize pool.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white rounded-lg">
                    <h4 className="font-semibold mb-2">Tournament Format</h4>
                    <p>Single Elimination Bracket</p>
                  </div>
                  <div className="p-4 bg-white rounded-lg">
                    <h4 className="font-semibold mb-2">Entry Fee</h4>
                    <p>$50 per team</p>
                  </div>
                </div>
              </div>
            )}

            {activeContent === "Tournament Rules" && (
              <div>
                <p className="mb-4">
                  Please read and follow all tournament rules carefully.
                  Violations may result in disqualification.
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>All matches must be played on scheduled time</li>
                  <li>Teams have 15 minutes grace period</li>
                  <li>No cheating or exploiting allowed</li>
                  <li>Respect all players and staff</li>
                </ul>
              </div>
            )}

            {activeContent === "Map Pool Information" && (
              <div>
                <p className="mb-4">
                  The following maps are available for the tournament:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-white rounded">Dust2</div>
                  <div className="p-3 bg-white rounded">Mirage</div>
                  <div className="p-3 bg-white rounded">Inferno</div>
                  <div className="p-3 bg-white rounded">Cache</div>
                </div>
              </div>
            )}

            {activeContent === "Registered Teams" && (
              <div>
                <p className="mb-4">
                  Currently registered teams (12/16 slots filled):
                </p>
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="flex items-center p-3 bg-white rounded-lg"
                    >
                      <div
                        className="w-8 h-8 rounded-full mr-3"
                        style={{ backgroundColor: "#007A55" }}
                      ></div>
                      <span className="font-semibold">Team #{i}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeContent === "Tournament Bracket" && (
              <div>
                <p className="mb-4">
                  The tournament bracket will be available once all teams are
                  registered.
                </p>
                <div className="p-8 bg-white rounded-lg text-center">
                  <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    Bracket will be generated soon...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
