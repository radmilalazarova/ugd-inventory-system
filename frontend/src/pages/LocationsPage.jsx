// src/pages/LocationsPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getLocations, createLocation, deleteLocation } from "../services/locationService";

const locationTypeLabel = (type) => {
    const map = { Office: "Kancelarija", Hall: "Sala", Warehouse: "Magacin", Other: "Ostanato" };
    return map[type] ?? type;
};

const locationTypeColor = (type) => {
    const map = {
        Office: { bg: "#dbeafe", text: "#1e40af" },
        Hall: { bg: "#dcfce7", text: "#166534" },
        Warehouse: { bg: "#fef9c3", text: "#854d0e" },
        Other: { bg: "#f1f5f9", text: "#475569" },
    };
    return map[type] ?? { bg: "#f1f5f9", text: "#475569" };
};

function LocationsPage() {
    const { user } = useAuth();
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        building: "", floor: "", room: "", type: "Office",
    });

    const isAdminOrStaff =
        user?.roles?.includes("Inventory-Admin") ||
        user?.roles?.includes("Inventory-Staff");

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        try {
            setIsLoading(true);
            const data = await getLocations();
            setLocations(data);
        } catch {
            setError("Greshka pri vcituvanje na lokациite.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Dali si siguren deka sakash da ja izbrishes ovaa lokacija?"))
            return;
        try {
            await deleteLocation(id);
            setLocations((prev) => prev.filter((l) => l.id !== id));
        } catch {
            alert("Greshka pri brishenje.");
        }
    };

    const handleSubmit = async () => {
        if (!form.building || !form.floor || !form.room) {
            alert("Site poliwa se zadolzitelni.");
            return;
        }
        try {
            const newLocation = await createLocation(form);
            setLocations((prev) => [...prev, newLocation]);
            setShowForm(false);
            setForm({ building: "", floor: "", room: "", type: "Office" });
        } catch {
            alert("Greshka pri zacuvuvanje.");
        }
    };

    const filtered = locations.filter((l) => {
        const matchSearch =
            l.building.toLowerCase().includes(search.toLowerCase()) ||
            l.room.toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter ? l.type === typeFilter : true;
        return matchSearch && matchType;
    });

    return (
        <div>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                    <h1 style={{ color: "#1e3a5f", margin: 0 }}>Lokacii</h1>
                    <p style={{ color: "#64748b", margin: "1rem 0 0" }}>
                        Upravuvanje so lokacii na sredstvata.
                    </p>
                </div>
                {isAdminOrStaff && (
                    <button
                        onClick={() => setShowForm(true)}
                        style={{
                            background: "#1e40af", color: "white", border: "none",
                            padding: "0.6rem 1.2rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "600",
                        }}
                    >
                        + Dodaj Lokacija
                    </button>
                )}
            </div>

            {/* Forma za dodavanje */}
            {showForm && (
                <div style={{
                    background: "white", borderRadius: "8px", padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "1.5rem",
                }}>
                    <h2 style={{ margin: "0 0 1rem", color: "#1e3a5f" }}>Dodaj Nova Lokacija</h2>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        {[
                            { label: "Zgrada *", name: "building", placeholder: "pr. Zgrada A" },
                            { label: "Kat *", name: "floor", placeholder: "pr. Kat 1" },
                            { label: "Prostorija *", name: "room", placeholder: "pr. Kancelarija 101" },
                        ].map((field) => (
                            <div key={field.name}>
                                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.3rem", color: "#475569" }}>
                                    {field.label}
                                </label>
                                <input
                                    type="text"
                                    placeholder={field.placeholder}
                                    value={form[field.name]}
                                    onChange={(e) => setForm((prev) => ({ ...prev, [field.name]: e.target.value }))}
                                    style={{
                                        width: "100%", padding: "0.5rem",
                                        border: "1px solid #cbd5e1", borderRadius: "6px",
                                        fontSize: "0.9rem", boxSizing: "border-box",
                                    }}
                                />
                            </div>
                        ))}
                        <div>
                            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.3rem", color: "#475569" }}>
                                Tip *
                            </label>
                            <select
                                value={form.type}
                                onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                                style={{
                                    width: "100%", padding: "0.5rem",
                                    border: "1px solid #cbd5e1", borderRadius: "6px",
                                    fontSize: "0.9rem", boxSizing: "border-box",
                                }}
                            >
                                <option value="Office">Kancelarija</option>
                                <option value="Hall">Sala</option>
                                <option value="Warehouse">Magacin</option>
                                <option value="Other">Ostanato</option>
                            </select>
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                        <button
                            onClick={handleSubmit}
                            style={{
                                background: "#1e40af", color: "white", border: "none",
                                padding: "0.6rem 1.2rem", borderRadius: "6px", cursor: "pointer",
                            }}
                        >
                            Zacuvaj
                        </button>
                        <button
                            onClick={() => setShowForm(false)}
                            style={{
                                background: "#f1f5f9", color: "#475569",
                                border: "1px solid #cbd5e1", padding: "0.6rem 1.2rem",
                                borderRadius: "6px", cursor: "pointer",
                            }}
                        >
                            Otkazi
                        </button>
                    </div>
                </div>
            )}

            {/* Filtri */}
            <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
                <input
                    type="text"
                    placeholder="Prebaruvaj po zgrada ili prostorija..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: 1, padding: "0.5rem 1rem",
                        border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.9rem",
                    }}
                />
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    style={{
                        padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                        borderRadius: "6px", fontSize: "0.9rem",
                    }}
                >
                    <option value="">Site tipovi</option>
                    <option value="Office">Kancelarija</option>
                    <option value="Hall">Sala</option>
                    <option value="Warehouse">Magacin</option>
                    <option value="Other">Ostanato</option>
                </select>
            </div>

            {/* Tabela */}
            <div style={{ background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
                {isLoading ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>Vcituvanje...</p>
                ) : error ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#dc2626" }}>{error}</p>
                ) : filtered.length === 0 ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>Nema lokacii za prikaz.</p>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f1f5f9", borderBottom: "2px solid #e2e8f0" }}>
                                <th style={thStyle}>Zgrada</th>
                                <th style={thStyle}>Kat</th>
                                <th style={thStyle}>Prostorija</th>
                                <th style={thStyle}>Tip</th>
                                {isAdminOrStaff && <th style={thStyle}>Akcii</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((location) => (
                                <tr key={location.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                                    <td style={tdStyle}>{location.building}</td>
                                    <td style={tdStyle}>{location.floor}</td>
                                    <td style={tdStyle}>{location.room}</td>
                                    <td style={tdStyle}>
                                        <span style={{
                                            padding: "0.2rem 0.6rem", borderRadius: "999px",
                                            fontSize: "0.8rem", fontWeight: "600",
                                            background: locationTypeColor(location.type).bg,
                                            color: locationTypeColor(location.type).text,
                                        }}>
                                            {locationTypeLabel(location.type)}
                                        </span>
                                    </td>
                                    {isAdminOrStaff && (
                                        <td style={tdStyle}>
                                            <button
                                                onClick={() => handleDelete(location.id)}
                                                style={{
                                                    background: "#dc2626", color: "white", border: "none",
                                                    padding: "0.3rem 0.7rem", borderRadius: "4px",
                                                    cursor: "pointer", fontSize: "0.8rem",
                                                }}
                                            >
                                                Izbrishi
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const thStyle = {
    padding: "0.75rem 1rem", textAlign: "left",
    fontSize: "0.85rem", fontWeight: "600", color: "#475569",
};

const tdStyle = {
    padding: "0.75rem 1rem", fontSize: "0.9rem", color: "#1e293b",
};

export default LocationsPage;