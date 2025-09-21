import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const useTabNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const getTabFromPath = (path) => {
    if (path === "/tournaments/active") return "active";
    if (path === "/tournaments/finished") return "finished";
    return "upcoming"; // Default for "/tournaments" or anything else
  };

  const [activeTab, setActiveTab] = useState(getTabFromPath(location.pathname));

  useEffect(() => {
    setActiveTab(getTabFromPath(location.pathname));
  }, [location.pathname]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "upcoming") {
      navigate("/tournaments");
    } else {
      navigate(`/tournaments/${tab}`);
    }
  };

  return { activeTab, handleTabChange };
};

export default useTabNavigation;
