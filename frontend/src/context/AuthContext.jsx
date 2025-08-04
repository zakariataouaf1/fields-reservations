// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { axiosClient } from "../api/axiosClient";
import { axiosBase } from "../api/axiosBase";

const AuthContext = createContext();
const getCsrfCookie = () => axiosBase.get("/sanctum/csrf-cookie");

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUser = async () => {
    try {
      const response = await axiosClient.get("/user");
      setUser(response.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    await getCsrfCookie(); // calls http://localhost:8000/sanctum/csrf-cookie
    await axiosClient.post("/login", credentials);
    await getUser();
  };

  const logout = async () => {
    await axiosClient.post("/logout");
    setUser(null);
  };

  useEffect(() => {
    getUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, getUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
