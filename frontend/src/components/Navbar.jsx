// src/components/Navbar.jsx
// Горната навигациска лента — прикажува лого, корисник и одјава
// Боите се усогласени со УГД брендингот: #D92027 (црвена), #313539 (темна)

import { useNavigate } from "react-router-dom";
import "../styles/navbar.css";

function Navbar({ user, isAuthenticated, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };
  

  if (!isAuthenticated) return null;

  return (
    <nav className="navbar">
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
      <div className="navbar-user">
        {/* Улога badge */}
        <span className="navbar-role">
          {user?.roles?.[0]?.replace("Inventory-", "") ?? "Корисник"}
        </span>

        {/* Корисничко ime */}
        <span style={{ fontSize: "0.9rem", color: "#E5E7EB" }}>
          {user?.name}
        </span>

        {/* Одјава копче */}
        <button
          onClick={handleLogout}
          className="logout-btn"
        >
          Одјави се
        </button>
      </div>
    </nav>
  );
}

export default Navbar;