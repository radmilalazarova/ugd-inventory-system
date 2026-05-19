// src/components/Navbar.jsx
// Горната навигациска лента — прикажува лого, корисник и одјава
// Боите се усогласени со УГД брендингот: #D92027 (црвена), #313539 (темна)

import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (isLoading) {
    return (
      <nav style={{
        background: "#313539",
        height: "60px",
        borderBottom: "3px solid #D92027",
      }} />
    );
  }

  if (!isAuthenticated) return null;

  return (
    <nav style={{
      background: "#313539",      // УГД темна боја
      color: "white",
      padding: "0 1.5rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      height: "60px",
      borderBottom: "3px solid #D92027", // УГД црвена линија
      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    }}>
      {/* Лого + Назив */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {/* УГД иконка */}
        {/* УГД Лого — слика од public/ugdlogo.png */}
        <img
          src="/ugdlogo.png"
          alt="УГД Лого"
          style={{
            width: "36px",
            height: "36px",
            objectFit: "contain",
          }}
        />
        <div>
          <div style={{ fontWeight: "700", fontSize: "1rem", lineHeight: 1.2 }}>
            УГД Инвентар
          </div>
          <div style={{ fontSize: "0.7rem", color: "#9CA3AF", lineHeight: 1 }}>
            Универзитет Гоце Делчев — Штип
          </div>
        </div>
      </div>

      {/* Десна страна — корисник + одјава */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {/* Улога badge */}
        <span style={{
          background: "#D92027",
          color: "white",
          padding: "2px 10px",
          borderRadius: "999px",
          fontSize: "0.75rem",
          fontWeight: "600",
        }}>
          {user?.roles?.[0]?.replace("Inventory-", "") ?? "Корисник"}
        </span>

        {/* Корисничко ime */}
        <span style={{ fontSize: "0.9rem", color: "#E5E7EB" }}>
          {user?.name}
        </span>

        {/* Одјава копче */}
        <button
          onClick={handleLogout}
          style={{
            background: "transparent",
            color: "#E5E7EB",
            border: "1px solid #4B5563",
            padding: "0.35rem 0.85rem",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "0.85rem",
            transition: "all 0.2s",
          }}
          onMouseOver={e => {
            e.target.style.background = "#D92027";
            e.target.style.borderColor = "#D92027";
          }}
          onMouseOut={e => {
            e.target.style.background = "transparent";
            e.target.style.borderColor = "#4B5563";
          }}
        >
          Одјави се
        </button>
      </div>
    </nav>
  );
}

export default Navbar;