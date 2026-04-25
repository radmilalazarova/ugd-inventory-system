// src/pages/UnauthorizedPage.jsx
import { useNavigate } from "react-router-dom";

function UnauthorizedPage() {
    // Hook за програмска навигација
    const navigate = useNavigate();

    return (
        <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            gap: "1rem"
        }}>
            {/* Vizuelna indikacija za zabranet pristap (crvena boja) */}
            <h1 style={{ color: "#dc2626" }}>403 - Немаш пристап</h1>
            <p>Немаш доволно права за оваа страница.</p>

            {/* Kopce za bezbedno vrakanje na pocetna */}
            <button
                onClick={() => navigate("/")}
                style={{
                    background: "#1e40af",
                    color: "white",
                    border: "none",
                    padding: "0.5rem 1.5rem",
                    borderRadius: "6px",
                    cursor: "pointer",
                }}
            >
                Назад на почетна
            </button>
        </div>
    );
}

export default UnauthorizedPage;