// src/pages/LoginPage.jsx
// Вистинска login форма — испраќа username/password до .NET API

import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
  e.preventDefault();
  setError(null);
  if (!username || !password) {
    setError("Внеси корисничко ime и лозинка.");
    return;
  }
  setIsLoading(true);
  try {
    // Директен fetch — не преку useAuth
    const response = await fetch(`http://localhost:5167/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message ?? "Погрешно корисничко ime или лозинка.");
    }

    const data = await response.json();
    sessionStorage.setItem("authToken", data.token);

    const userData = {
      name: data.fullName,
      email: data.email,
      username: data.username,
      role: data.role,
      roles: [MapRoleToFrontend(data.role)],
      department: data.department,
    };

    onLoginSuccess(userData); // Ажурирај App state
    navigate("/");
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};

function MapRoleToFrontend(role) {
  const map = {
    Administrator: "Inventory-Admin",
    Referent:      "Inventory-Staff",
    Commission:    "Inventory-Commission",
    Manager:       "Inventory-Manager",
    Employee:      "Inventory-Employee",
  };
  return map[role] ?? "Inventory-Employee";
}

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F3F4F6",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1rem",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "420px",
      }}>

        {/* Лого картичка */}
        <div style={{
          background: "#313539",
          borderRadius: "16px 16px 0 0",
          padding: "2rem",
          textAlign: "center",
          borderBottom: "4px solid #D92027",
        }}>
          <img
            src="/ugdlogo.png"
            alt="УГД"
            style={{
              width: "64px",
              height: "64px",
              objectFit: "contain",
              filter: "brightness(0) invert(1)",
              marginBottom: "12px",
            }}
          />
          <h1 style={{
            color: "white",
            margin: "0 0 4px",
            fontSize: "1.4rem",
            fontWeight: "700",
          }}>
            УГД Инвентар
          </h1>
          <p style={{
            color: "#9CA3AF",
            margin: 0,
            fontSize: "0.85rem",
          }}>
            Универзитет Гоце Делчев — Штип
          </p>
        </div>

        {/* Форма картичка */}
        <div style={{
          background: "white",
          borderRadius: "0 0 16px 16px",
          padding: "2rem",
          boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
        }}>
          <h2 style={{
            color: "#313539",
            margin: "0 0 1.5rem",
            fontSize: "1.1rem",
            fontWeight: "600",
          }}>
            Најавете се
          </h2>

          {/* Грешка */}
          {error && (
            <div style={{
              background: "#FFF1F1",
              border: "1px solid #FECACA",
              borderRadius: "8px",
              padding: "0.75rem",
              color: "#D92027",
              fontSize: "0.85rem",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Username */}
            <div style={{ marginBottom: "1rem" }}>
              <label style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "6px",
              }}>
                Корисничко ime
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Внеси корисничко ime"
                autoFocus
                style={{
                  width: "100%",
                  padding: "0.65rem 0.875rem",
                  border: "1.5px solid #D1D5DB",
                  borderRadius: "8px",
                  fontSize: "0.95rem",
                  boxSizing: "border-box",
                  outline: "none",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => e.target.style.borderColor = "#D92027"}
                onBlur={(e) => e.target.style.borderColor = "#D1D5DB"}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "6px",
              }}>
                Лозинка
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Внеси лозинка"
                  style={{
                    width: "100%",
                    padding: "0.65rem 2.5rem 0.65rem 0.875rem",
                    border: "1.5px solid #D1D5DB",
                    borderRadius: "8px",
                    fontSize: "0.95rem",
                    boxSizing: "border-box",
                    outline: "none",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#D92027"}
                  onBlur={(e) => e.target.style.borderColor = "#D1D5DB"}
                />
                {/* Покажи/скриј лозинка */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#9CA3AF",
                    fontSize: "1rem",
                  }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Login копче */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: "100%",
                background: isLoading ? "#9CA3AF" : "#D92027",
                color: "white",
                border: "none",
                padding: "0.75rem",
                borderRadius: "8px",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: isLoading ? "not-allowed" : "pointer",
                transition: "background 0.2s",
              }}
            >
              {isLoading ? "Најавување..." : "Најави се"}
            </button>
          </form>

          {/* Тест корисници */}
          <div style={{
            marginTop: "1.5rem",
            padding: "1rem",
            background: "#F9FAFB",
            borderRadius: "8px",
            border: "1px solid #F3F4F6",
          }}>
            <p style={{
              fontSize: "0.75rem",
              fontWeight: "700",
              color: "#6B7280",
              margin: "0 0 8px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}>
              Тест корисници
            </p>
            {[
              { username: "admin",    password: "admin123",    role: "Admin" },
              { username: "referent", password: "referent123", role: "Referent" },
              { username: "komisija", password: "komisija123", role: "Komisija" },
              { username: "manager",  password: "manager123",  role: "Manager" },
              { username: "vraboten", password: "vraboten123", role: "Вработен" },
            ].map((u) => (
              <button
                key={u.username}
                onClick={() => {
                  setUsername(u.username);
                  setPassword(u.password);
                }}
                style={{
                  display: "inline-block",
                  margin: "2px 4px 2px 0",
                  padding: "3px 10px",
                  background: "#EFF6FF",
                  color: "#1D4ED8",
                  border: "1px solid #BFDBFE",
                  borderRadius: "999px",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  fontWeight: "500",
                }}
              >
                {u.username} ({u.role})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;