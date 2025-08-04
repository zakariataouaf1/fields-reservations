import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const useTabNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(
    location.pathname === "/matches/finished" ? "finished" : "new"
  );

  useEffect(() => {
    setActiveTab(
      location.pathname === "/matches/finished" ? "finished" : "new"
    );
  }, [location.pathname]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(tab === "new" ? "/matches" : "/matches/finished");
  };

  return { activeTab, handleTabChange };
};

export default useTabNavigation;
