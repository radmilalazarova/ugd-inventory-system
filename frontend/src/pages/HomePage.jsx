// src/pages/HomePage.jsx
import { useAuth } from "../hooks/useAuth";

function HomePage() {
  const { user } = useAuth();

  return (
      <div style={{ padding: "2rem" }}>
      <h1 style={{ color: "#0f172a" }}>УГД Систем за Инвентар!</h1>
      <div style={{
        background: "#f0f9ff",
        border: "1px solid #0ea5e9",
        borderRadius: "8px",
        padding: "1rem",
        marginTop: "1rem"
      }}>
        <h2 style={{ color: "#0f172a" }}>Добредојде, {user?.name ?? "Корисник"}!</h2>
        <p>Email: {user?.username}</p>
        <p>Улога: {user?.roles?.[0]}</p>
      </div>
    </div>
  );
}

export default HomePage;