// src/pages/LoginPage.jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    await login();
    navigate("/"); // Оди на главната страница по логирање
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      background: "#f8fafc"
    }}>
      <div style={{
        background: "white",
        padding: "2rem",
        borderRadius: "12px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        textAlign: "center",
        width: "320px"
      }}>
        <h1 style={{ color: "#1e40af", marginBottom: "0.5rem" }}>
          УГД Инвентар
        </h1>
        <p style={{ color: "#64748b", marginBottom: "0.25rem" }}>
          Универзитет Гоце Делчев — Штип
        </p>
        <p style={{
          color: "#f59e0b",
          fontSize: "0.8rem",
          marginBottom: "1.5rem",
          background: "#fef3c7",
          padding: "0.4rem",
          borderRadius: "4px"
        }}>
          Development режим — Mock логирање
        </p>
        <button
          onClick={handleLogin}
          style={{
            background: "#0078d4",
            color: "white",
            border: "none",
            padding: "0.75rem 1.5rem",
            borderRadius: "6px",
            fontSize: "1rem",
            cursor: "pointer",
            width: "100%"
          }}
        >
          Најави се (Development)
        </button>
      </div>
    </div>
  );
}

export default LoginPage;