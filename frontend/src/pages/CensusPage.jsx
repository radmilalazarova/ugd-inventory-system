// src/pages/CensusPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import {
    getCensuses,
    createCensus,
    completeCensus,
    getCensusItems,
    getMissingAssets,
} from "../services/censusService";
import { getEmployees } from "../services/employeeService";
import Modal from "../components/Modal";
import "../styles/CensusPage.css"; // Импорт на респонзивните стилови

function CensusPage() {
    const { user } = useAuth();
    const [censuses, setCensuses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCensus, setSelectedCensus] = useState(null);
    const [censusItems, setCensusItems] = useState([]);
    const [missingAssets, setMissingAssets] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newYear, setNewYear] = useState(new Date().getFullYear());
    const [employees, setEmployees] = useState([]);
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [newDate, setNewDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const resetForm = () => {
        setNewYear(new Date().getFullYear());
        setNewDate(new Date().toISOString().split("T")[0]);
        setSelectedEmployees([]);
    };

    const handleCloseForm = () => {
        setShowCreateForm(false);
        resetForm();
    };

    const isAdmin = user?.roles?.includes("Inventory-Admin");

    const fetchCensuses = async () => {
        try {
            setIsLoading(true);
            const data = await getCensuses();
            setCensuses(data);
        } catch {
            setError("Грешка при вчитување на пописите.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const load = async () => {
            try {
                setIsLoading(true);
                const [censusData, employeeData] = await Promise.all([
                    getCensuses(),
                    getEmployees(),
                ]);
                setCensuses(censusData);
                setEmployees(employeeData);
            } catch {
                setError("Грешка при вчитување.");
            } finally {
                setIsLoading(false);
            }
        };
        void load(); // eslint-disable-line
    }, []);

    const handleSelectCensus = async (census) => {
        setSelectedCensus(census);
        try {
            const [items, missing] = await Promise.all([
                getCensusItems(census.id),
                getMissingAssets(census.id),
            ]);
            setCensusItems(items);
            setMissingAssets(missing);
        } catch {
            setCensusItems([]);
            setMissingAssets([]);
        }
    };

    const handleCreateCensus = async () => {
        try {
            await createCensus({
                year: newYear,
                employeeIds: selectedEmployees,
            });
            setShowCreateForm(false);
            resetForm();
            fetchCensuses();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleCompleteCensus = async (id) => {
        if (!window.confirm("Дали си сигурен дека сакаш да го завршиш пописот?"))
            return;
        try {
            await completeCensus(id);
            fetchCensuses();
            setSelectedCensus(null);
        } catch {
            alert("Грешка при вчитување на пописот.");
        }
    };

    return (
        <div className="census-container">
            {/* Header */}
            <div className="census-header">
                <div>
                    <h1 className="census-title">Попис</h1>
                    <p className="census-subtitle">
                        Активни пописни листи и проверка на состојба.
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="btn-action-outline"
                    >
                        + Нов попис
                    </button>
                )}
            </div>

            {/* Create Census Modal */}
            {showCreateForm && (
                <Modal title="Креирај нов попис" onClose={handleCloseForm}>
                    <div className="modal-form-flex">
                        {/* Година */}
                        <div>
                            <label className="form-group-label">Година</label>
                            <input
                                type="number"
                                value={newYear}
                                onChange={(e) => setNewYear(parseInt(e.target.value) || new Date().getFullYear())}
                                min="2020"
                                max="2100"
                                className="form-input-field"
                            />
                        </div>

                        {/* Датум */}
                        <div>
                            <label className="form-group-label">Датум на почеток</label>
                            <input
                                type="date"
                                value={newDate}
                                onChange={(e) => {
                                    const selectedDate = e.target.value;
                                    setNewDate(selectedDate);
                                    if (selectedDate) {
                                        const year = new Date(selectedDate).getFullYear();
                                        setNewYear(year);
                                    }
                                }}
                                className="form-input-field"
                                style={{ colorScheme: "light" }}
                            />
                        </div>

                        {/* Референти */}
                        <div>
                            <label className="form-group-label">Референти за попис</label>
                            <div className="employee-checkbox-list">
                                {employees.map((emp) => (
                                    <label key={emp.id} className="employee-checkbox-item">
                                        <input
                                            type="checkbox"
                                            checked={selectedEmployees.includes(emp.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedEmployees([...selectedEmployees, emp.id]);
                                                } else {
                                                    setSelectedEmployees(
                                                        selectedEmployees.filter((id) => id !== emp.id)
                                                    );
                                                }
                                            }}
                                        />
                                        <div>
                                            <div className="employee-item-name">{emp.fullName}</div>
                                            <div className="employee-item-dept">{emp.department}</div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="modal-buttons-wrapper">
                            <button
                                onClick={handleCreateCensus}
                                className="btn-action-outline modal-btn-submit"
                            >
                                Креирај попис
                            </button>
                            <button
                                onClick={handleCloseForm}
                                className="btn-action-outline modal-btn-submit"
                            >
                                Откажи
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Lista na popisi */}
            {isLoading ? (
                <p className="status-message" style={{ color: "#64748b" }}>Вчитување...</p>
            ) : error ? (
                <p className="status-message" style={{ color: "#dc2626" }}>{error}</p>
            ) : censuses.length === 0 ? (
                <p className="status-message" style={{ color: "#94a3b8" }}>
                    Нема пописи. Креирајте нов попис.
                </p>
            ) : (
                <div className="census-grid-list">
                    {censuses.map((census) => (
                        <div
                            key={census.id}
                            onClick={() => handleSelectCensus(census)}
                            className={`census-card ${selectedCensus?.id === census.id ? "selected" : ""}`}
                        >
                            {/* Header na popis */}
                            <div className="census-card-header">
                                <div>
                                    <h2 className="census-card-title">Попис {census.year}</h2>
                                    <span
                                        className={`status-badge ${census.status === "Active" ? "active" : "completed"}`}
                                    >
                                        {census.status === "Active" ? "Активен" : "Завршен"}
                                    </span>
                                </div>
                                {isAdmin && census.status === "Active" && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleCompleteCensus(census.id);
                                        }}
                                        className="btn-action-outline"
                                        style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}
                                    >
                                        Заврши Попис
                                    </button>
                                )}
                            </div>

                            {/* Progress bar */}
                            <div className="progress-container">
                                <div className="progress-labels">
                                    <span className="progress-text">Напредок</span>
                                    <span className="progress-value">{census.progressPercent}%</span>
                                </div>
                                <div className="progress-track">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${census.progressPercent}%` }}
                                    />
                                </div>
                            </div>

                            {/* Statistiki */}
                            <div className="stats-grid">
                                {[
                                    { label: "Вкупно", value: census.totalAssets },
                                    { label: "Скенирани", value: census.scannedAssets },
                                    { label: "Недостасуваат", value: census.missingAssets },
                                    { label: "Оштетени", value: census.damagedAssets },
                                ].map((stat) => (
                                    <div key={stat.label} className="stat-box">
                                        <div className="stat-number">{stat.value}</div>
                                        <div className="stat-label">{stat.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Detalji na selektiran popis */}
            {selectedCensus && (
                <div className="details-split-grid">
                    {/* Skenirani sredstva */}
                    <div className="details-panel">
                        <h2 className="panel-title scanned-title">Скенирани Средства</h2>
                        {censusItems.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "1rem" }}>
                                Нема скенирани средства.
                            </p>
                        ) : (
                            censusItems.map((item) => (
                                <div key={item.id} className="scanned-item-row">
                                    <div className="item-main-info">
                                        <div className="item-name-text">{item.assetName}</div>
                                        <div className="item-sub-text">{item.assetInventoryNumber}</div>
                                    </div>
                                    <span
                                        className="item-status-badge"
                                        style={{
                                            background:
                                                item.status === "Found"
                                                    ? "#dcfce7"
                                                    : item.status === "Damaged"
                                                        ? "#fef9c3"
                                                        : "#fee2e2",
                                            color:
                                                item.status === "Found"
                                                    ? "#166534"
                                                    : item.status === "Damaged"
                                                        ? "#854d0e"
                                                        : "#991b1b",
                                        }}
                                    >
                                        {item.status === "Found"
                                            ? "Констатирано"
                                            : item.status === "Damaged"
                                                ? "Оштетено"
                                                : "Недостасува"}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Nedostasuvacki sredstva */}
                    <div className="details-panel">
                        <h2 className="panel-title missing-title">
                            Недостасуваат ({missingAssets.length})
                        </h2>
                        {missingAssets.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "1rem" }}>
                                Сите средства се скенирани!
                            </p>
                        ) : (
                            missingAssets.map((asset) => (
                                <div key={asset.id} className="missing-item-row">
                                    <div className="item-name-text">{asset.name}</div>
                                    <div className="item-sub-text">{asset.inventoryNumber}</div>
                                    <div className="item-sub-text" style={{ color: "#94a3b8" }}>
                                        {asset.locationName}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default CensusPage;