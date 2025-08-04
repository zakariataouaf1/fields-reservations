// src/layouts/GuestLayout.jsx
import React from "react";
import { useAuth } from "../context/authContext";
import { Navigate, Outlet } from "react-router-dom";

const GuestLayout = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) return <Navigate to="/" />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-400 to-blue-500 p-4">
      <div
        className="relative max-w-5xl w-full bg-white shadow-2xl rounded-lg overflow-hidden"
        style={{ height: "500px" }}
      >
        {/* Image Section - Right Side */}
        <div className="absolute top-0 right-0 h-full w-1/2 z-10">
          <img
            src="/path-to-your-image.jpg"
            alt="Football pitch"
            className="h-full w-full object-cover"
          />
          {/* Text Overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-30 flex flex-col items-center justify-center text-white text-center px-6">
            <span className="text-xl font-semibold mb-3">
              Chaque nouveau joueur est
              <br />
              une nouvelle aventure
              <br />
              sur le terrain
            </span>
            <span className="text-base font-medium">
              Rejoignez-nous et créez votre profil !
            </span>
          </div>
        </div>

        {/* Form Section - Left Side */}
        <div className="relative z-20 w-1/2 h-full">
          <div className="flex items-center justify-center h-full p-6">
            <div className="w-full max-w-sm">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestLayout;
