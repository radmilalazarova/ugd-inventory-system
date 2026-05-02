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

    const isAdmin = user?.roles?.includes("Inventory-Admin");

    useEffect(() => {
        fetchCensuses();
    }, []);

    const fetchCensuses = async () => {
        try {
            setIsLoading(true);
            const data = await getCensuses();
            setCensuses(data);
        } catch {
            setError("Greshka pri vcituvanje na popisite.");
        } finally {
            setIsLoading(false);
        }
    };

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
            await createCensus({ year: newYear });
            setShowCreateForm(false);
            fetchCensuses();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleCompleteCensus = async (id) => {
        if (!window.confirm("Dali si siguren deka sakash da go zavrsish popisot?"))
            return;
        try {
            await completeCensus(id);
            fetchCensuses();
            setSelectedCensus(null);
        } catch {
            alert("Greshka pri zavrsuvanje na popisot.");
        }
    };

    return (
        <div>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                    <h1 style={{ color: "#1e3a5f", margin: 0 }}>Popis</h1>
                    <p style={{ color: "#64748b", margin: "1rem 0 0" }}>
                        Aktivni popisni listi i proverka na sostojba.
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setShowCreateForm(true)}
                        style={{
                            background: "#1e40af", color: "white", border: "none",
                            padding: "0.6rem 1.2rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "600",
                        }}
                    >
                        + Nov Popis
                    </button>
                )}
            </div>

            {/* Create Form */}
            {showCreateForm && (
                <div style={{
                    background: "white", borderRadius: "8px", padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "1.5rem",
                }}>
                    <h2 style={{ margin: "0 0 1rem", color: "#1e3a5f" }}>Kreiraj Nov Popis</h2>
                    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                        <input
                            type="number"
                            value={newYear}
                            onChange={(e) => setNewYear(parseInt(e.target.value))}
                            min="2020" max="2100"
                            style={{
                                padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                                borderRadius: "6px", fontSize: "0.9rem", width: "150px",
                            }}
                        />
                        <button
                            onClick={handleCreateCensus}
                            style={{
                                background: "#1e40af", color: "white", border: "none",
                                padding: "0.5rem 1.2rem", borderRadius: "6px", cursor: "pointer",
                            }}
                        >
                            Kreiraj
                        </button>
                        <button
                            onClick={() => setShowCreateForm(false)}
                            style={{
                                background: "#f1f5f9", color: "#475569",
                                border: "1px solid #cbd5e1", padding: "0.5rem 1.2rem",
                                borderRadius: "6px", cursor: "pointer",
                            }}
                        >
                            Otkazi
                        </button>
                    </div>
                </div>
            )}

            {/* Lista na popisi */}
            {isLoading ? (
                <p style={{ textAlign: "center", color: "#64748b" }}>Vcituvanje...</p>
            ) : error ? (
                <p style={{ textAlign: "center", color: "#dc2626" }}>{error}</p>
            ) : censuses.length === 0 ? (
                <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>
                    Nema popisi. Kreirajte nov popis.
                </p>
            ) : (
                <div style={{ display: "grid", gap: "1rem", marginBottom: "1.5rem" }}>
                    {censuses.map((census) => (
                        <div
                            key={census.id}
                            onClick={() => handleSelectCensus(census)}
                            style={{
                                background: "white", borderRadius: "8px", padding: "1.5rem",
                                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                                border: selectedCensus?.id === census.id ? "2px solid #1e40af" : "2px solid transparent",
                                cursor: "pointer",
                            }}
                        >
                            {/* Header na popis */}
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                                <div>
                                    <h2 style={{ margin: 0, color: "#1e3a5f" }}>Popis {census.year}</h2>
                                    <span style={{
                                        display: "inline-block", marginTop: "0.25rem",
                                        padding: "0.2rem 0.6rem", borderRadius: "999px",
                                        fontSize: "0.8rem", fontWeight: "600",
                                        background: census.status === "Active" ? "#dcfce7" : "#f1f5f9",
                                        color: census.status === "Active" ? "#166534" : "#475569",
                                    }}>
                                        {census.status === "Active" ? "Aktiven" : "Zavrsen"}
                                    </span>
                                </div>
                                {isAdmin && census.status === "Active" && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleCompleteCensus(census.id); }}
                                        style={{
                                            background: "#166534", color: "white", border: "none",
                                            padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer",
                                        }}
                                    >
                                        Zavrsi Popis
                                    </button>
                                )}
                            </div>

                            {/* Progress bar */}
                            <div style={{ marginBottom: "0.5rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                                    <span style={{ fontSize: "0.85rem", color: "#475569" }}>Napredok</span>
                                    <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#1e3a5f" }}>
                                        {census.progressPercent}%
                                    </span>
                                </div>
                                <div style={{ background: "#e2e8f0", borderRadius: "999px", height: "8px" }}>
                                    <div style={{
                                        background: "#1e40af",
                                        width: `${census.progressPercent}%`,
                                        height: "8px", borderRadius: "999px",
                                        transition: "width 0.5s ease",
                                    }} />
                                </div>
                            </div>

                            {/* Statistiki */}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem", marginTop: "1rem" }}>
                                {[
                                    { label: "Vkupno", value: census.totalAssets, color: "#1e40af", bg: "#dbeafe" },
                                    { label: "Skenirani", value: census.scannedAssets, color: "#166534", bg: "#dcfce7" },
                                    { label: "Nedostasuvaat", value: census.missingAssets, color: "#991b1b", bg: "#fee2e2" },
                                    { label: "Osteteni", value: census.damagedAssets, color: "#854d0e", bg: "#fef9c3" },
                                ].map((stat) => (
                                    <div key={stat.label} style={{
                                        background: stat.bg, borderRadius: "6px",
                                        padding: "0.75rem", textAlign: "center",
                                    }}>
                                        <div style={{ fontSize: "1.5rem", fontWeight: "700", color: stat.color }}>
                                            {stat.value}
                                        </div>
                                        <div style={{ fontSize: "0.75rem", color: stat.color }}>
                                            {stat.label}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Detalji na selektiran popis */}
            {selectedCensus && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>

                    {/* Skenirani sredstva */}
                    <div style={{ background: "white", borderRadius: "8px", padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                        <h2 style={{ margin: "0 0 1rem", color: "#1e3a5f" }}>Skenirani Sredstva</h2>
                        {censusItems.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "1rem" }}>
                                Nema skenirani sredstva.
                            </p>
                        ) : (
                            censusItems.map((item) => (
                                <div key={item.id} style={{
                                    borderBottom: "1px solid #e2e8f0", padding: "0.75rem 0",
                                    display: "flex", justifyContent: "space-between",
                                }}>
                                    <div>
                                        <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{item.assetName}</div>
                                        <div style={{ color: "#64748b", fontSize: "0.8rem" }}>{item.assetInventoryNumber}</div>
                                    </div>
                                    <span style={{
                                        padding: "0.2rem 0.6rem", borderRadius: "999px",
                                        fontSize: "0.8rem", fontWeight: "600",
                                        background: item.status === "Found" ? "#dcfce7" : item.status === "Damaged" ? "#fef9c3" : "#fee2e2",
                                        color: item.status === "Found" ? "#166534" : item.status === "Damaged" ? "#854d0e" : "#991b1b",
                                    }}>
                                        {item.status === "Found" ? "Konstatirano" : item.status === "Damaged" ? "Osteteno" : "Nedostasуva"}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Nedostasuvacki sredstva */}
                    <div style={{ background: "white", borderRadius: "8px", padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
                        <h2 style={{ margin: "0 0 1rem", color: "#991b1b" }}>Nedostasuvaat ({missingAssets.length})</h2>
                        {missingAssets.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "1rem" }}>
                                Site sredstva se skenirani! ✅
                            </p>
                        ) : (
                            missingAssets.map((asset) => (
                                <div key={asset.id} style={{
                                    borderBottom: "1px solid #e2e8f0", padding: "0.75rem 0",
                                }}>
                                    <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>{asset.name}</div>
                                    <div style={{ color: "#64748b", fontSize: "0.8rem" }}>{asset.inventoryNumber}</div>
                                    <div style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{asset.locationName}</div>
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