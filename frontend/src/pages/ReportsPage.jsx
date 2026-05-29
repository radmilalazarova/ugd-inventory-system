// src/pages/ReportsPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getCensuses } from "../services/censusService";
import {
    downloadAssetsPdf,
    downloadAssetsExcel,
    downloadCensusPdf,
    downloadCensusExcel,
} from "../services/reportService";
import "../styles/ReportsPage.css";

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

    const handleMouseEnter = (e) => {
        e.target.style.setProperty("--hover-bg", "#dc2626");
        e.target.style.setProperty("--hover-text", "#FFFFFF");
    };

    const handleMouseLeave = (e) => {
        e.target.style.removeProperty("--hover-bg");
        e.target.style.removeProperty("--hover-text");
    };

    return (
        <div className="reports-container">
            {/* Header */}
            <div className="reports-header">
                <h1 className="reports-title">Извештаи</h1>
                <p className="reports-subtitle">
                    Генериранје и преземање на извештаи за инвентарот.
                </p>
            </div>

            {/* Izvestai za sredstva */}
            <div className="reports-card">
                <h2>Инвентарна листа на средства</h2>
                <p>
                    Целосна листа на сите средства со локација, категорија и одговорно лице.
                </p>

                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <button
                        onClick={() => handleDownload(downloadAssetsPdf)}
                        disabled={isLoading}
                        className="btn-action"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        Преземи PDF
                    </button>
                    <button
                        onClick={() => handleDownload(downloadAssetsExcel)}
                        disabled={isLoading}
                        className="btn-action"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        Преземи Excel
                    </button>
                </div>
            </div>

            {/* Izvestai za popis */}
            {(isAdmin || isManager) && (
                <div className="reports-card">
                    <h2>Извештаи за Попис</h2>
                    <p style={{ marginBottom: "1rem" }}>
                        Изберете попис и преземете го Извештајот.
                    </p>

                    {/* Filtri */}
                    <div className="filters-container">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option value="">Сите пописи</option>
                            <option value="Active">Активни</option>
                            <option value="Completed">Завршени</option>
                        </select>

                        <select
                            value={selectedCensusId}
                            onChange={(e) => setSelectedCensusId(e.target.value)}
                            className="filter-select"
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
                                className="btn-action"
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                            >
                                Преземи PDF
                            </button>
                            <button
                                onClick={() => handleDownload(() => downloadCensusExcel(selectedCensusId))}
                                disabled={isLoading}
                                className="btn-action"
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                            >
                                Преземи Excel
                            </button>
                        </div>
                    )}

                    {!selectedCensusId && (
                        <p style={{ color: "#94a3b8", fontSize: "0.9rem", margin: 0 }}>
                            Избери попис од листата погоре за да ги видите опциите за преземање.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default ReportsPage;
