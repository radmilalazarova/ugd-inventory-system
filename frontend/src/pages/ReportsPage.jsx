// src/pages/ReportsPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getCensuses } from "../services/censusService";
import {
    downloadAssetsPdf,
    downloadAssetsExcel,
    downloadCensusPdf,
    downloadCensusExcel,
    downloadWarehousePdf,
    downloadWarehouseExcel,
    downloadWriteOffPdf,
    downloadWriteOffExcel,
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
    const isStaff = user?.roles?.includes("Inventory-Staff");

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
            alert("Грешка при преземање на извештајот.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleMouseEnter = (e) => {
        e.currentTarget.style.setProperty("--hover-bg", "#dc2626");
        e.currentTarget.style.setProperty("--hover-text", "#FFFFFF");
    };
    const handleMouseLeave = (e) => {
        e.currentTarget.style.removeProperty("--hover-bg");
        e.currentTarget.style.removeProperty("--hover-text");
    };

    // Помошна компонента за копчиња — го избегнува повторувањето
    const DownloadButtons = ({ onPdf, onExcel }) => (
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <button
                onClick={() => handleDownload(onPdf)}
                disabled={isLoading}
                className="btn-action"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {isLoading ? "Вчитување..." : "Преземи PDF"}
            </button>
            <button
                onClick={() => handleDownload(onExcel)}
                disabled={isLoading}
                className="btn-action"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {isLoading ? "Вчитување..." : "Преземи Excel"}
            </button>
        </div>
    );

    return (
        <div className="reports-container">
            {/* ── HEADER ──────────────────────────────────────────────── */}
            <div className="reports-header">
                <h1 className="reports-title">Извештаи</h1>
                <p className="reports-subtitle">
                    Генерирање и преземање на извештаи за инвентарот.
                </p>
            </div>

            {/* ── 1. ИНВЕНТАРНА ЛИСТА ─────────────────────────────────── */}
            <div className="reports-card">
                <h2>Инвентарна листа на средства</h2>
                <p>
                    Целосна листа на сите активни средства со локација,
                    категорија и одговорно лице.
                </p>
                <DownloadButtons
                    onPdf={downloadAssetsPdf}
                    onExcel={downloadAssetsExcel}
                />
            </div>

            {/* ── 2. ИЗВЕШТАЈ ЗА ПОПИС (само Admin и Manager) ─────────── */}
            {(isAdmin || isManager) && (
                <div className="reports-card">
                    <h2>Извештај за попис</h2>
                    <p style={{ marginBottom: "1rem" }}>
                        Констатирани, недостасувачки и оштетени средства за избран попис.
                    </p>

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
                                    Попис {c.year} —{" "}
                                    {c.status === "Active" ? "Активен" : "Завршен"}
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedCensusId ? (
                        <DownloadButtons
                            onPdf={() => downloadCensusPdf(selectedCensusId)}
                            onExcel={() => downloadCensusExcel(selectedCensusId)}
                        />
                    ) : (
                        <p style={{ color: "#94a3b8", fontSize: "0.9rem", margin: 0 }}>
                            Избери попис за да ги видиш опциите за преземање.
                        </p>
                    )}
                </div>
            )}

            {/* ── 3. СРЕДСТВА ВО МАГАЦИН (Admin, Staff, Manager) ──────── */}
            {(isAdmin || isStaff || isManager) && (
                <div className="reports-card">
                    <h2>Средства во магацин</h2>
                    <p>
                        Листа на сите средства без доделено одговорно лице
                        (незадолжени, физички во магацин).
                    </p>
                    <DownloadButtons
                        onPdf={downloadWarehousePdf}
                        onExcel={downloadWarehouseExcel}
                    />
                </div>
            )}

            {/* ── 4. ОТПИШАНИ СРЕДСТВА (само Admin и Manager) ─────────── */}
            {(isAdmin || isManager) && (
                <div className="reports-card">
                    <h2>Отпишани средства</h2>
                    <p>
                        Листа на сите средства со статус <strong>Отпишано</strong>,
                        со последното одговорно лице и локација.
                    </p>
                    <DownloadButtons
                        onPdf={downloadWriteOffPdf}
                        onExcel={downloadWriteOffExcel}
                    />
                </div>
            )}
        </div>
    );
}

export default ReportsPage;