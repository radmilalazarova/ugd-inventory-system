// src/pages/LocationsPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import Modal from "../components/Modal";
import { getLocations, createLocation, deleteLocation } from "../services/locationService";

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
  const [locations, setLocations]   = useState([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [error, setError]           = useState(null);
  const [search, setSearch]         = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showModal, setShowModal]   = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError]   = useState(null);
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
    <div style={{ maxWidth: "1000px" }}>
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "1.5rem",
      }}>
        <div>
          <h1 style={{ color: "#313539", margin: 0 }}>Локации</h1>
                  <p style={{ color: "#6B7280", margin: "1rem 0 0", fontSize: "0.9rem" }}>
            Управување со локации на средствата.
          </p>
        </div>
        {isAdminOrStaff && (
          <button
                      onClick={() => {
                          setForm({ building: "", floor: "", room: "", type: "" });
                          setShowModal(true)
                      }}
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
            + Додај локација
          </button>
        )}
      </div>

      {/* Филтри */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Пребарувај по зграда или просторија..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, padding: "0.5rem 1rem",
              border: "1px solid #D1D5DB", borderRadius: "6px", fontSize: "0.9rem", background: "#FFFFFF", color: "#000000",
}}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
                  style={{
                      padding: "0.5rem 1rem", border: "1px solid #dc2626",
                      borderRadius: "6px", fontSize: "0.9rem", background: "var(--hover-bg, #FFFFFF)",
                      color: "var(--hover-text, #dc2626)", cursor: "pointer", }}
        >
          <option value="">Сите типови</option>
          <option value="Office">Канцеларија</option>
          <option value="Hall">Сала</option>
          <option value="Warehouse">Магацин</option>
          <option value="Other">Останато</option>
        </select>
      </div>

      {/* Табела */}
      <div style={{
        background: "white", borderRadius: "12px",
        border: "1px solid #F3F4F6",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden",
      }}>
        {isLoading ? (
          <p style={{ textAlign: "center", padding: "2rem", color: "#6B7280" }}>
            Вчитување...
          </p>
        ) : error ? (
          <p style={{ textAlign: "center", padding: "2rem", color: "#D92027" }}>
            {error}
          </p>
        ) : filtered.length === 0 ? (
          <p style={{ textAlign: "center", padding: "2rem", color: "#9CA3AF" }}>
            Нема локации за приказ.
          </p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #F3F4F6" }}>
                {["Зграда", "Кат", "Просторија", "Тип", isAdminOrStaff ? "Акции" : ""].map((h) =>
                  h ? (
                    <th key={h} style={{
                      padding: "0.7rem 1.25rem", textAlign: "left",
                      fontSize: "0.75rem", fontWeight: "700",
                      color: "#6B7280", textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}>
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
                  <td style={{ padding: "0.85rem 1.25rem", fontWeight: "600", color: "#313539" }}>
                    {loc.building}
                  </td>
                  <td style={{ padding: "0.85rem 1.25rem", color: "#6B7280" }}>
                    {loc.floor}
                  </td>
                  <td style={{ padding: "0.85rem 1.25rem", color: "#313539" }}>
                    {loc.room}
                  </td>
                  <td style={{ padding: "0.85rem 1.25rem" }}>
                    <span style={{
                      background: locationTypeColor(loc.type).bg,
                      color: locationTypeColor(loc.type).text,
                      padding: "2px 10px", borderRadius: "999px",
                      fontSize: "0.75rem", fontWeight: "600",
                    }}>
                      {locationTypeLabel(loc.type)}
                    </span>
                  </td>
                  {isAdminOrStaff && (
                    <td style={{ padding: "0.85rem 1.25rem" }}>
                      <button
                        onClick={() => handleDelete(loc.id)}
                        style={{
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                          padding: "0.3rem 0.7rem", borderRadius: "6px",
                            cursor: "pointer", fontSize: "0.8rem", fontWeight: "520", transition: "all 0.2s"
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
              }}
              >
          {formError && (
            <div style={{
              background: "#FFF1F1", border: "1px solid #FECACA",
              borderRadius: "6px", padding: "0.75rem",
              color: "#D92027", fontSize: "0.85rem", marginBottom: "1rem",
            }}>
              ⚠️ {formError}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem", background:"FFFFFF"}}>
            {[
              { label: "Зграда *", name: "building", placeholder: "пр. Зграда А" },
              { label: "Кат *",    name: "floor",    placeholder: "пр. Кат 1" },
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

          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
                          style={{
                              flex: 1,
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
              {isSubmitting ? "Зачувување..." : "Зачувај локација"}
            </button>
            <button
                          onClick={() => { setShowModal(false);
                              setForm({ building: "", floor: "", room: "", type: "" });
                              setFormError(null);
                          }}
                          style={{
                              flex: 1,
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
        </Modal>
      )}
    </div>
  );
}

export default LocationsPage;