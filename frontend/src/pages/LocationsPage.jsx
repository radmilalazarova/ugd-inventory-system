// src/pages/LocationsPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import Modal from "../components/Modal";
import { getLocations, createLocation, deleteLocation } from "../services/locationService";
import "../styles/LocationsPage.css"; // Импорт на стиловите

const locationTypeLabel = (type) => {
    const map = { Office: "Канцеларија", Hall: "Сала", Warehouse: "Магацин", Other: "Останато" };
    return map[type] ?? type;
};

const locationTypeColor = (type) => {
    const map = {
        Office: { bg: "#F9FAFB", text: "#313539" },
        Hall: { bg: "#F9FAFB", text: "#313539" },
        Warehouse: { bg: "#F9FAFB", text: "#313539" },
        Other: { bg: "#F9FAFB", text: "#313539" },
    };
    return map[type] ?? { bg: "#F1F5F9", text: "#475569" };
};

function LocationsPage() {
    const { user } = useAuth();
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState(null);
    const [form, setForm] = useState({
        building: "", floor: "", room: "", type: "Office",
    });

    const isAdminOrStaff =
        user?.roles?.includes("Inventory-Admin") ||
        user?.roles?.includes("Inventory-Staff");

    const fetchLocations = async () => {
        try {
            setIsLoading(true);
            const data = await getLocations();
            setLocations(data);
        } catch {
            setError("Грешка при вчитување на локациите.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void fetchLocations(); // eslint-disable-line
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Дали сакаш да ја избришеш оваа локација?")) return;
        try {
            await deleteLocation(id);
            setLocations((prev) => prev.filter((l) => l.id !== id));
        } catch {
            alert("Грешка при бришење.");
        }
    };

    const handleSubmit = async () => {
        setFormError(null);
        if (!form.building || !form.floor || !form.room || !form.type) {
            setFormError("Сите полиња се задолжителни.");
            return;
        }
        try {
            setIsSubmitting(true);
            const newLocation = await createLocation(form);
            setLocations((prev) => [...prev, newLocation]);
            setShowModal(false);
            setForm({ building: "", floor: "", room: "", type: "", });
        } catch {
            setFormError("Грешка при зачувување.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const filtered = locations.filter((l) => {
        const matchSearch =
            l.building.toLowerCase().includes(search.toLowerCase()) ||
            l.room.toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter ? l.type === typeFilter : true;
        return matchSearch && matchType;
    });

    const inputStyle = {
        width: "100%", padding: "0.6rem 0.875rem",
        border: "1.5px solid #D1D5DB", borderRadius: "8px",
        fontSize: "0.9rem", boxSizing: "border-box",
        background: "#FFFFFF", color: "#313539",
    };

    const labelStyle = {
        display: "block", fontSize: "0.82rem",
        fontWeight: "600", color: "#374151", marginBottom: "4px",
    };

    return (
        <div className="locations-container">
            {/* Header */}
            <div className="locations-header">
                <div>
                    <h1 className="locations-title">Локации</h1>
                    <p className="locations-subtitle">Управување со локации на средствата.</p>
                </div>
                {isAdminOrStaff && (
                    <button
                        onClick={() => {
                            setForm({ building: "", floor: "", room: "", type: "" });
                            setShowModal(true);
                        }}
                        className="btn-action"
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                        + Додај локација
                    </button>
                )}
            </div>

            {/* Филтри */}
            <div className="filters-container">
                <input
                    type="text"
                    placeholder="Пребарувај по зграда или просторија..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-input"
                />
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="filter-select"
                >
                    <option value="">Сите типови</option>
                    <option value="Office">Канцеларија</option>
                    <option value="Hall">Сала</option>
                    <option value="Warehouse">Магацин</option>
                    <option value="Other">Останато</option>
                </select>
            </div>

            {/* Табела */}
            <div className="table-wrapper">
                {isLoading ? (
                    <p className="status-text" style={{ color: "#6B7280" }}>Вчитување...</p>
                ) : error ? (
                    <p className="status-text" style={{ color: "#D92027" }}>{error}</p>
                ) : filtered.length === 0 ? (
                    <p className="status-text" style={{ color: "#9CA3AF" }}>Нема локации за приказ.</p>
                ) : (
                    <table className="locations-table">
                        <thead>
                            <tr className="th-row">
                                {["Зграда", "Кат", "Просторија", "Тип", isAdminOrStaff ? "Акции" : ""].map((h) =>
                                    h ? (
                                        <th key={h} className="table-th">
                                            {h}
                                        </th>
                                    ) : null
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((loc) => (
                                <tr key={loc.id}
                                    style={{ borderBottom: "1px solid #F9FAFB" }}
                                    onMouseOver={(e) => e.currentTarget.style.background = "#FAFAFA"}
                                    onMouseOut={(e) => e.currentTarget.style.background = "transparent"}
                                >
                                    <td className="td-building">{loc.building}</td>
                                    <td className="td-floor">{loc.floor}</td>
                                    <td className="td-room">{loc.room}</td>
                                    <td className="td-type">
                                        <span
                                            className="type-badge"
                                            style={{
                                                background: locationTypeColor(loc.type).bg,
                                                color: locationTypeColor(loc.type).text,
                                            }}
                                        >
                                            {locationTypeLabel(loc.type)}
                                        </span>
                                    </td>
                                    {isAdminOrStaff && (
                                        <td className="td-actions">
                                            <button
                                                onClick={() => handleDelete(loc.id)}
                                                className="delete-button"
                                                onMouseEnter={(e) => {
                                                    e.target.style.setProperty("--hover-bg", "#dc2626");
                                                    e.target.style.setProperty("--hover-text", "#FFFFFF");
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.target.style.removeProperty("--hover-bg");
                                                    e.target.style.removeProperty("--hover-text");
                                                }}
                                            >
                                                Избриши
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal за додавање */}
            {showModal && (
                <Modal title="Додај нова локација" onClose={() => {
                    setShowModal(false);
                    setFormError(null);
                    setForm({ building: "", floor: "", room: "", type: "" });
                }}>
                    {formError && (
                        <div className="error-badge">
                            ⚠️ {formError}
                        </div>
                    )}

                    <div className="modal-grid">
                        {[
                            { label: "Зграда *", name: "building", placeholder: "пр. Зграда А" },
                            { label: "Кат *", name: "floor", placeholder: "пр. Кат 1" },
                            { label: "Просторија *", name: "room", placeholder: "пр. Канцеларија 101" },
                        ].map((f) => (
                            <div key={f.name}>
                                <label style={labelStyle}>{f.label}</label>
                                <input
                                    type="text"
                                    placeholder={f.placeholder}
                                    value={form[f.name]}
                                    onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                                    style={inputStyle}
                                />
                            </div>
                        ))}

                        <div>
                            <label style={labelStyle}>Тип *</label>
                            <select
                                value={form.type}
                                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                                style={inputStyle}
                            >
                                <option value="">- Избери Тип -</option>
                                <option value="Office">Канцеларија</option>
                                <option value="Hall">Сала</option>
                                <option value="Warehouse">Магацин</option>
                                <option value="Other">Останато</option>
                            </select>
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="btn-action"
                            style={{ flex: 1 }}
                            onMouseEnter={(e) => {
                                e.target.style.setProperty("--hover-bg", "#dc2626");
                                e.target.style.setProperty("--hover-text", "#FFFFFF");
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.removeProperty("--hover-bg");
                                e.target.style.removeProperty("--hover-text");
                            }}
                        >
                            {isSubmitting ? "Зачувување..." : "Зачувај локација"}
                        </button>
                        <button
                            onClick={() => {
                                setShowModal(false);
                                setForm({ building: "", floor: "", room: "", type: "" });
                                setFormError(null);
                            }}
                            className="btn-action"
                            style={{ flex: 1 }}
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
                </Modal>
            )}
        </div>
    );
}

export default LocationsPage;
