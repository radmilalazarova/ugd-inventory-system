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
            alert("Greshka pri prezemanje.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: "1.5rem" }}>
                <h1 style={{ color: "#1e3a5f", margin: 0 }}>Izvestai</h1>
                <p style={{ color: "#64748b", margin: "1rem 0 0" }}>
                    Generiranje i prezemanje na izvestai za inventarot.
                </p>
            </div>

            {/* Izvestai za sredstva */}
            <div style={{
                background: "white", borderRadius: "8px", padding: "1.5rem",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "1.5rem",
            }}>
                <h2 style={{ color: "#1e3a5f", margin: "0 0 1rem" }}>
                    Inventarna Lista na Sredstva
                </h2>
                <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
                    Celosna lista na site sredstva so lokacija, kategorija i odgovorno lice.
                </p>

                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <button
                        onClick={() => handleDownload(downloadAssetsPdf)}
                        disabled={isLoading}
                        style={{
                            background: "#dc2626", color: "white", border: "none",
                            padding: "0.75rem 1.5rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "600", fontSize: "0.9rem",
                            display: "flex", alignItems: "center", gap: "0.5rem",
                        }}
                    >
                        📄 Prezemи PDF
                    </button>
                    <button
                        onClick={() => handleDownload(downloadAssetsExcel)}
                        disabled={isLoading}
                        style={{
                            background: "#166534", color: "white", border: "none",
                            padding: "0.75rem 1.5rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "600", fontSize: "0.9rem",
                            display: "flex", alignItems: "center", gap: "0.5rem",
                        }}
                    >
                        📊 Prezemи Excel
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
                        Izvestai za Popis
                    </h2>
                    <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: "1rem" }}>
                        Izberete popis i prezemete go izvestaot.
                    </p>

                    {/* Filtri */}
                    <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{
                                padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                                borderRadius: "6px", fontSize: "0.9rem",
                            }}
                        >
                            <option value="">Site popisi</option>
                            <option value="Active">Aktivni</option>
                            <option value="Completed">Zavrseni</option>
                        </select>

                        <select
                            value={selectedCensusId}
                            onChange={(e) => setSelectedCensusId(e.target.value)}
                            style={{
                                padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                                borderRadius: "6px", fontSize: "0.9rem", minWidth: "200px",
                            }}
                        >
                            <option value="">Izberi popis...</option>
                            {filteredCensuses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    Popis {c.year} — {c.status === "Active" ? "Aktiven" : "Zavrsen"}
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
                                    background: "#dc2626", color: "white", border: "none",
                                    padding: "0.75rem 1.5rem", borderRadius: "6px",
                                    cursor: "pointer", fontWeight: "600", fontSize: "0.9rem",
                                    display: "flex", alignItems: "center", gap: "0.5rem",
                                }}
                            >
                                📄 Prezemи PDF
                            </button>
                            <button
                                onClick={() => handleDownload(() => downloadCensusExcel(selectedCensusId))}
                                disabled={isLoading}
                                style={{
                                    background: "#166534", color: "white", border: "none",
                                    padding: "0.75rem 1.5rem", borderRadius: "6px",
                                    cursor: "pointer", fontWeight: "600", fontSize: "0.9rem",
                                    display: "flex", alignItems: "center", gap: "0.5rem",
                                }}
                            >
                                📊 Prezemи Excel
                            </button>
                        </div>
                    )}

                    {!selectedCensusId && (
                        <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
                            Izberi popis od listata pogore za da gi vidite opcite za prezemanje.
                        </p>
                    )}
                </div>
            )}

            {/* Info poraka za mock rezim */}
            <div style={{
                background: "#fef9c3", border: "1px solid #fde68a",
                borderRadius: "8px", padding: "1rem",
            }}>
                <p style={{ color: "#854d0e", fontSize: "0.9rem", margin: 0 }}>
                    ⚠️ Momentalno vo mock rezim — download ke raboti koga ke se povrzeme so vistinsкiot API.
                </p>
            </div>
        </div>
    );
}

export default ReportsPage;