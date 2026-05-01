// src/components/Navbar.jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Dodeka se vcituva auth sostojbata, prikazuvaj prazen navbar
  if (isLoading) {
    return (
      <nav style={{
        background: "#1e40af",
        color: "white",
        padding: "0.75rem 1.5rem",
        height: "50px",
      }} />
    );
  }

  // Ako ne e logiran, ne prikazuvaj navbar
  if (!isAuthenticated) return null;

  return (
    <nav style={{
      background: "#1e40af",
      color: "white",
      padding: "0.75rem 1.5rem",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      height: "50px",
    }}>
      <span style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
        УГД Инвентар
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <span style={{ fontSize: "0.9rem" }}>{user?.name}</span>
        <button
          onClick={handleLogout}
          style={{
            background: "transparent",
            color: "white",
            border: "1px solid white",
            padding: "0.35rem 0.85rem",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "0.9rem"
          }}
        >
          Одјави се
        </button>
      </div>
    </nav>
  );
}

export default Navbar;