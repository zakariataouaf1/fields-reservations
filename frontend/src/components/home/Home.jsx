import React from "react";

const Home = () => {
  return (
    <div className="relative bg-gradient-to-br from-gray-900 via-emerald-900 to-gray-800 overflow-hidden -m-7">
      {/* Background Pattern - spans entire page */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-32 h-32 border-2 border-emerald-400 rounded-full"></div>
        <div className="absolute top-40 right-32 w-24 h-24 border-2 border-emerald-300 rounded-full"></div>
        <div className="absolute bottom-32 left-32 w-20 h-20 border-2 border-emerald-500 rounded-full"></div>
        <div className="absolute bottom-20 right-20 w-28 h-28 border-2 border-emerald-400 rounded-full"></div>
        <div className="absolute top-[120vh] right-20 w-40 h-40 border-2 border-emerald-300 rounded-full"></div>
        <div className="absolute top-[140vh] left-16 w-32 h-32 border-2 border-emerald-400 rounded-full"></div>
        <div className="absolute top-[160vh] left-1/3 w-24 h-24 border-2 border-emerald-500 rounded-full"></div>
        <div className="absolute top-[180vh] right-1/3 w-28 h-28 border-2 border-emerald-300 rounded-full"></div>
      </div>

      {/* Soccer Field Lines Background - spans entire page */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/2 left-0 w-full h-px bg-emerald-400 transform -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-1/2 w-px h-full bg-emerald-400 transform -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-1/2 w-48 h-48 border-2 border-emerald-400 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute top-[150vh] left-1/4 w-full max-w-md h-px bg-emerald-400 transform rotate-45"></div>
        <div className="absolute top-[170vh] right-1/4 w-full max-w-md h-px bg-emerald-400 transform -rotate-45"></div>
        <div className="absolute top-[160vh] right-1/4 w-32 h-32 border-2 border-emerald-400 transform rotate-12"></div>
      </div>

      {/* First Section - Hero */}
      <div className="relative z-10 container mx-auto px-6 py-20 flex items-center min-h-screen">
        <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
          {/* Left Content */}
          <div className="text-white space-y-8">
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              YOUR SOCCER
              <br />
              <span className="text-emerald-400">JOURNEY</span>
              <br />
              STARTS HERE
            </h1>

            <p className="text-xl lg:text-2xl text-gray-300 leading-relaxed max-w-lg">
              Reserve premium soccer fields, organize matches with friends, join
              tournaments and experience the beautiful game.
            </p>

            <button className="group bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-emerald-500/25">
              <span className="flex items-center gap-3">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
                JOIN NOW
              </span>
            </button>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              <div className="border-l-4 border-emerald-500 pl-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-5 h-5 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                  </svg>
                  <span className="text-emerald-400 font-bold text-2xl lg:text-3xl">
                    2,150+
                  </span>
                </div>
                <p className="text-gray-400 text-sm font-medium">
                  ACTIVE PLAYERS
                </p>
              </div>

              <div className="border-l-4 border-emerald-500 pl-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-5 h-5 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-emerald-400 font-bold text-2xl lg:text-3xl">
                    5,420+
                  </span>
                </div>
                <p className="text-gray-400 text-sm font-medium">
                  FIELDS BOOKED
                </p>
              </div>

              <div className="border-l-4 border-emerald-500 pl-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-5 h-5 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="text-emerald-400 font-bold text-2xl lg:text-3xl">
                    $45,800+
                  </span>
                </div>
                <p className="text-gray-400 text-sm font-medium">
                  REVENUE GENERATED
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            <div className="relative">
              <img
                src="/public/23200918021.png"
                alt="Field booking interface"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Custom Matches Section */}
      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
          {/* Left Content - Image Placeholder */}
          <div className="relative flex justify-center lg:justify-start">
            <div className="relative w-full max-w-lg">
              {/* Image placeholder with soccer theme */}
              <div className="aspect-square bg-gradient-to-br from-emerald-800/50 to-gray-800/50 rounded-2xl border border-emerald-600/30 flex items-center justify-center shadow-2xl bg-[url('/public/pngegg.png')] bg-cover bg-center ">
                {/* Soccer ball icon placeholder */}
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-8 h-8 bg-emerald-500/20 rounded-full blur-sm"></div>
              <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-emerald-400/10 rounded-full blur-sm"></div>
            </div>
          </div>

          {/* Right Content - Custom Matches Info */}
          <div className="text-white space-y-8">
            <div>
              <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">
                CUSTOM
                <br />
                <span className="text-emerald-400">MATCHES</span>
              </h2>
              <p className="text-xl lg:text-2xl text-gray-300 leading-relaxed">
                Play with your friends on a separate field.
              </p>
            </div>

            <div className="space-y-4">
              {[
                "Choose the status of match whether public or private",
                "Manage parameters of the website",
                "If you're the host you can kick players",
                "Custom size of players you need",
                "Choose a convenient location and create a match of your preference",
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-4 group">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mt-3 flex-shrink-0 group-hover:bg-emerald-400 transition-colors duration-200"></div>
                  <p className="text-gray-300 group-hover:text-white transition-colors duration-200 text-lg">
                    {text}
                  </p>
                </div>
              ))}
            </div>

            <button className="group bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-emerald-500/25">
              <span className="flex items-center gap-3">
                <svg
                  className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-7 4h12l-2 2H7l2-2z"
                  />
                </svg>
                START PLAYING
              </span>
            </button>
          </div>
        </div>
      </div>
      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
          {/* Left Content - Tournaments Info */}
          <div className="text-white space-y-8">
            <div>
              <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">
                TOURNAMENTS
                <br />
                <span className="text-emerald-400">AND LEAGUES</span>
              </h2>
              <p className="text-xl lg:text-2xl text-gray-300 leading-relaxed">
                Take part in a variety of esports tournaments and monthly
                leagues.
              </p>
            </div>

            <p className="text-lg text-gray-400 leading-relaxed">
              This is a great opportunity for every player to advance to the
              top, raise their level and win prizes
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="border-l-4 border-red-500 pl-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-6 h-6 text-red-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  <span className="text-white font-bold text-3xl lg:text-4xl">
                    10,000
                  </span>
                </div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wide">
                  TOURNAMENTS HELD
                </p>
              </div>

              <div className="border-l-4 border-emerald-500 pl-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-6 h-6 text-emerald-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-white font-bold text-3xl lg:text-4xl">
                    $456,000+
                  </span>
                </div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wide">
                  TOTAL PRIZES WON
                </p>
              </div>
            </div>

            <button className="group bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-500/25">
              <span className="flex items-center gap-3">
                <svg
                  className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-7 4h12l-2 2H7l2-2z"
                  />
                </svg>
                START PLAYING
              </span>
            </button>
          </div>

          {/* Right Content - Tournament Interface Mockup */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg">
              {/* Tournament Interface Mockup */}
              <div className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 rounded-2xl border border-gray-700/50 p-6 shadow-2xl backdrop-blur-sm">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-white font-bold text-xl">Tournaments</h3>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                </div>

                {/* Tournament Mode Tabs */}
                <div className="flex gap-2 mb-6">
                  <button className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                    SOLO
                  </button>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                    PARTY
                  </button>
                  <button className="bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                    5v5
                  </button>
                </div>

                {/* Tournament List */}
                <div className="space-y-3">
                  {[
                    { name: "Weekly Cup", players: "128/128", prize: "$500" },
                    {
                      name: "Monthly League",
                      players: "64/128",
                      prize: "$1000",
                    },
                    {
                      name: "Elite Tournament",
                      players: "32/64",
                      prize: "$2000",
                    },
                  ].map((tournament, i) => (
                    <div
                      key={i}
                      className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-white font-semibold">
                          {tournament.name}
                        </h4>
                        <span className="text-emerald-400 font-bold">
                          {tournament.prize}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-400">
                          Players: {tournament.players}
                        </span>
                        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors">
                          JOIN
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-8 h-8 bg-red-500/20 rounded-full blur-sm"></div>
              <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-emerald-400/10 rounded-full blur-sm"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
