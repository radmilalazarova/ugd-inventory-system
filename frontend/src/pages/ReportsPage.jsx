// src/pages/ReportsPage.jsx
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { getCensuses } from "../services/censusService";
import {
    downloadAssetsPdf,
    downloadAssetsExcel,
    downloadCensusPdf,
    downloadCensusExcel,
} from "../services/reportService";
import { useEffect } from "react";

function ReportsPage() {
    const { user } = useAuth();
    const [censuses, setCensuses] = useState([]);
    const [selectedCensusId, setSelectedCensusId] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [statusFilter, setStatusFilter] = useState("");

    const isAdmin = user?.roles?.includes("Inventory-Admin");
    const isManager = user?.roles?.includes("Inventory-Manager");

    useEffect(() => {
        getCensuses().then(setCensuses).catch(() => { });
    }, []);

    const filteredCensuses = censuses.filter((c) =>
        statusFilter ? c.status === statusFilter : true
    );

    const handleDownload = async (fn) => {
        try {
            setIsLoading(true);
            await fn();
        } catch {
            alert("Грешка при преземање.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: "1.5rem" }}>
                <h1 style={{ color: "#1e3a5f", margin: 0 }}>Извештаи</h1>
                <p style={{ color: "#64748b", margin: "1rem 0 0", fontSize: "0.9rem" }}>
                    Генериранје и преземање на извештаи за инвентарот.
                </p>
            </div>

            {/* Izvestai za sredstva */}
            <div style={{
                background: "white", borderRadius: "8px", padding: "1.5rem",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "1.5rem",
            }}>
                <h2 style={{ color: "#1e3a5f", margin: "0 0 1rem" }}>
                    Инвентарна листа на средства
                </h2>
                <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
                    Целосна листа на сите средства со локација, категорија и одговорно лице.
                </p>

                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <button
                        onClick={() => handleDownload(downloadAssetsPdf)}
                        disabled={isLoading}
                        style={{
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.75rem 1.5rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "520", fontSize: "0.9rem",
                            display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                         Преземи PDF
                    </button>
                    <button
                        onClick={() => handleDownload(downloadAssetsExcel)}
                        disabled={isLoading}
                        style={{
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.75rem 1.5rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "520", fontSize: "0.9rem",
                            display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                         Преземи Excel
                    </button>
                </div>
            </div>

            {/* Izvestai za popis */}
            {(isAdmin || isManager) && (
                <div style={{
                    background: "white", borderRadius: "8px", padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "1.5rem",
                }}>
                    <h2 style={{ color: "#1e3a5f", margin: "0 0 1rem" }}>
                        Извештаи за Попис
                    </h2>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1rem" }}>
                        Изберете попис и преземете го Извештајот.
                    </p>

                    {/* Filtri */}
                    <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{
                                padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                                borderRadius: "6px", fontSize: "0.9rem", background:"#FFFFFF", color:"#000000"
                            }}
                        >
                            <option value="">Сите пописи</option>
                            <option value="Active">Активни</option>
                            <option value="Completed">Завршени</option>
                        </select>

                        <select
                            value={selectedCensusId}
                            onChange={(e) => setSelectedCensusId(e.target.value)}
                            style={{
                                padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                                borderRadius: "6px", fontSize: "0.9rem", minWidth: "200px", background:"#FFFFFF", color:"#000000"
                            }}
                        >
                            <option value="">Избери попис...</option>
                            {filteredCensuses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    Попис {c.year} — {c.status === "Active" ? "Активен" : "Завршен"}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Export kopinja */}
                    {selectedCensusId && (
                        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                            <button
                                onClick={() => handleDownload(() => downloadCensusPdf(selectedCensusId))}
                                disabled={isLoading}
                                style={{
                                    background: "var(--hover-bg, #FFFFFF)",
                                    color: "var(--hover-text, #dc2626)",
                                    border: "1px solid #dc2626",
                                    padding: "0.75rem 1.5rem", borderRadius: "6px",
                                    cursor: "pointer", fontWeight: "520", fontSize: "0.9rem",
                                    display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s",
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.setProperty("--hover-bg", "#dc2626");
                                    e.target.style.setProperty("--hover-text", "#FFFFFF");
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.removeProperty("--hover-bg");
                                    e.target.style.removeProperty("--hover-text");
                                }}
                            >
                                 Преземи PDF
                            </button>
                            <button
                                onClick={() => handleDownload(() => downloadCensusExcel(selectedCensusId))}
                                disabled={isLoading}
                                style={{
                                    background: "var(--hover-bg, #FFFFFF)",
                                    color: "var(--hover-text, #dc2626)",
                                    border: "1px solid #dc2626",
                                    padding: "0.75rem 1.5rem", borderRadius: "6px",
                                    cursor: "pointer", fontWeight: "520", fontSize: "0.9rem",
                                    display: "flex", alignItems: "center", gap: "0.5rem", transition: "all 0.2s",
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.setProperty("--hover-bg", "#dc2626");
                                    e.target.style.setProperty("--hover-text", "#FFFFFF");
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.removeProperty("--hover-bg");
                                    e.target.style.removeProperty("--hover-text");
                                }}
                            >
                                 Преземи Excel
                            </button>
                        </div>
                    )}

                    {!selectedCensusId && (
                        <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
                            Избери попис од листата погоре за да ги видите опциите за преземање.
                        </p>
                    )}
                </div>
            )}

        </div>
    );
}

export default ReportsPage;