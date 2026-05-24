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
    new Date().toISOString().split("T")[0] // Денешен датум во YYYY-MM-DD формат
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
        load();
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
        <div>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                    <h1 style={{ color: "#1e3a5f", margin: 0 }}>Попис</h1>
                    <p style={{ color: "#64748b", margin: "1rem 0 0", fontSize: "0.9rem" }}>
                        Активни пописни листи и проверка на состојба.
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setShowCreateForm(true)}
                        style={{
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.75rem",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: "520",
                            fontSize: "0.95rem",
                            transition: "all 0.2s"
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
                        + Нов попис
                    </button>
                )}
            </div>

            {/* Create Form */}
            {/* Create Census Modal */}
{showCreateForm && (
  <Modal
    title="Креирај нов попис"
    onClose={handleCloseForm}
  >
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "1rem"
    }}>

      {/* Година */}
      <div>
        <label style={{
          display: "block",
          marginBottom: "6px",
          fontWeight: "600",
          color: "#313539"
        }}>
          Година
        </label>

        <input
          type="number"
          value={newYear}
          onChange={(e) => setNewYear(parseInt(e.target.value))}
          min="2020"
          max="2100"
          style={{
            width: "100%",
            padding: "0.7rem",
            border: "1px solid #D1D5DB",
              borderRadius: "8px",
              background: "#FFFFFF",
            color:"#000000"
          }}
        />
      </div>

      {/* Датум */}
      <div>
        <label style={{
          display: "block",
          marginBottom: "6px",
          fontWeight: "600",
          color: "#313539"
        }}>
          Датум на почеток
        </label>

        <input
          type="date"
          value={newDate}
          onChange={(e) => {
      const selectedDate = e.target.value;
      setNewDate(selectedDate);
      
      // Ако има избран датум, извлечи ја годината од него и ажурирај го newYear
      if (selectedDate) {
        const year = new Date(selectedDate).getFullYear();
        setNewYear(year);
      }
    }}
          style={{
            width: "100%",
            padding: "0.7rem",
            border: "1px solid #D1D5DB",
              borderRadius: "8px",
              background: "#FFFFFF",
              color: "#000000",
              colorScheme: "light",
          }}
        />
      </div>

      {/* Референти */}
      <div>
        <label style={{
          display: "block",
          marginBottom: "8px",
          fontWeight: "600",
          color: "#313539"
        }}>
          Референти за попис
        </label>

        <div style={{
          border: "1px solid #D1D5DB",
          borderRadius: "8px",
          maxHeight: "220px",
          overflowY: "auto",
          background: "#fff"
        }}>
          {employees.map((emp) => (
            <label
              key={emp.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "0.8rem",
                borderBottom: "1px solid #F3F4F6",
                cursor: "pointer"
              }}
            >
              <input
                type="checkbox"
                checked={selectedEmployees.includes(emp.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedEmployees([
                      ...selectedEmployees,
                      emp.id
                    ]);
                  } else {
                    setSelectedEmployees(
                      selectedEmployees.filter(id => id !== emp.id)
                    );
                  }
                }}
              />

              <div>
                <div style={{ fontWeight: "600" }}>
                  {emp.fullName}
                </div>

                <div style={{
                  fontSize: "0.8rem",
                  color: "#6B7280"
                }}>
                  {emp.department}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

                        {/* Buttons */}
                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "0.75rem",
                            marginTop: "1.5rem"
                        }}>
                            <button
                                onClick={handleCreateCensus}
                                style={{
                                    flex: 1,
                                    minWidth: "140px",
                                    background: "var(--hover-bg, #FFFFFF)",
                                    color: "var(--hover-text, #dc2626)",
                                    border: "1px solid #dc2626",
                                    padding: "0.75rem",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontWeight: "520",
                                    fontSize: "0.95rem",
                                    transition: "all 0.2s"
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
                                 Креирај попис
                            </button>
                            <button
                                onClick={handleCloseForm}
                                style={{
                                    flex: 1, // Овозможува иста големина
                                    minWidth: "140px",
                                    background: "var(--hover-bg, #FFFFFF)",
                                    color: "var(--hover-text, #dc2626)",
                                    border: "1px solid #dc2626",
                                    padding: "0.75rem",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontWeight: "520",
                                    fontSize: "0.95rem",
                                    transition: "all 0.2s"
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
                                Откажи
                            </button>
                        </div>
    </div>
  </Modal>
)}

            {/* Lista na popisi */}
            {isLoading ? (
                <p style={{ textAlign: "center", color: "#64748b" }}>Вчитување...</p>
            ) : error ? (
                <p style={{ textAlign: "center", color: "#dc2626" }}>{error}</p>
            ) : censuses.length === 0 ? (
                <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>
                    Нема пописи. Креирајте нов попис.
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
                                    <h2 style={{ margin: 0, color: "#1e3a5f" }}>Попис {census.year}</h2>
                                    <span style={{
                                        display: "inline-block", marginTop: "0.25rem",
                                        padding: "0.2rem 0.6rem", borderRadius: "999px",
                                        fontSize: "0.8rem", fontWeight: "600",
                                        background: census.status === "Active" ? "#dcfce7" : "#f1f5f9",
                                        color: census.status === "Active" ? "#166534" : "#475569",
                                    }}>
                                        {census.status === "Active" ? "Активен" : "Завршен"}
                                    </span>
                                </div>
                                {isAdmin && census.status === "Active" && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleCompleteCensus(census.id); }}
                                        style={{
                                            background: "var(--hover-bg, #FFFFFF)", color: "var(--hover-text, #dc2626)", border: "1px solid #dc2626",
                                            padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer", transition: "all 0.2s",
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
                                        Заврши Попис
                                    </button>
                                )}
                            </div>

                            {/* Progress bar */}
                            <div style={{ marginBottom: "0.5rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                                    <span style={{ fontSize: "0.85rem", color: "#475569" }}>Напредок</span>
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
                                    { label: "Вкупно", value: census.totalAssets, color: "#313539", bg: "#E3E3E3" },
                                    { label: "Скенирани", value: census.scannedAssets, color: "#313539", bg: "#E3E3E3" },
                                    { label: "Недостасуваат", value: census.missingAssets, color: "#313539", bg: "#E3E3E3" },
                                    { label: "Оштетени", value: census.damagedAssets, color: "#313539", bg: "#E3E3E3" },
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
                        <h2 style={{ margin: "0 0 1rem", color: "#1e3a5f" }}>Скренирани Средства</h2>
                        {censusItems.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "1rem" }}>
                                Нема скенирани средства.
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
                        <h2 style={{ margin: "0 0 1rem", color: "#dc2626" }}>Недостасуваат ({missingAssets.length})</h2>
                        {missingAssets.length === 0 ? (
                            <p style={{ color: "#94a3b8", textAlign: "center", padding: "1rem" }}>
                                Сите средства се скенирани! 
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