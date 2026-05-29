// src/pages/TransfersPage.jsx
// Страница за трансфер на средства — преглед на историја и нов трансфер
import { useState, useEffect } from "react";
import { getAssets } from "../services/assetService";
import { getEmployees } from "../services/employeeService";
import { getLocations } from "../services/locationService";
import { getTransferHistory, createTransfer } from "../services/transferService";
import { useAuth } from "../hooks/useAuth";

// ─── Стилски константи (усогласени со AssetsPage) ───────────────────────────
const thStyle = {
    padding: "0.75rem 1rem",
    textAlign: "left",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#475569",
};
const tdStyle = {
    padding: "0.75rem 1rem",
    fontSize: "0.9rem",
    color: "#1e293b",
};

// ─── Главна компонента ───────────────────────────────────────────────────────
function TransfersPage() {
    const { user } = useAuth();

    // Права — само Admin и Referent/Staff можат да прават трансфери
    const isAdminOrStaff =
        user?.roles?.includes("Inventory-Admin") ||
        user?.roles?.includes("Inventory-Staff");

    // State
    const [assets, setAssets] = useState([]);
    const [selectedAssetId, setSelectedAssetId] = useState("");
    const [transfers, setTransfers] = useState([]);
    const [isLoadingTransfers, setIsLoadingTransfers] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState(null);

    // Вчитај ги средствата при монтирање
    useEffect(() => {
        getAssets()
            .then(setAssets)
            .catch(() => setError("Грешка при вчитување на средствата."));
    }, []);

    // Вчитај историја на трансфери кога е избрано средство
    useEffect(() => {
        if (!selectedAssetId) {
            setTransfers([]);
            return;
        }
        setIsLoadingTransfers(true);
        setError(null);
        getTransferHistory(parseInt(selectedAssetId))
            .then(setTransfers)
            .catch(() => setError("Грешка при вчитување на историјата."))
            .finally(() => setIsLoadingTransfers(false));
    }, [selectedAssetId]);

    const handleTransferSaved = () => {
        setShowForm(false);
        // Освежи ја историјата по успешен трансфер
        if (selectedAssetId) {
            setIsLoadingTransfers(true);
            getTransferHistory(parseInt(selectedAssetId))
                .then(setTransfers)
                .catch(() => {})
                .finally(() => setIsLoadingTransfers(false));
        }
    };

    const selectedAsset = assets.find((a) => a.id === parseInt(selectedAssetId));

    return (
        <div>
            {/* ── HEADER ─────────────────────────────────────────────────────── */}
            <div className="assets-page-header">
                <div>
                    <h1 className="assets-page-title">Трансфери</h1>
                    <p className="assets-page-subtitle">
                        Пренос на средства меѓу вработени и локации.
                    </p>
                </div>
                {isAdminOrStaff && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="assets-primary-btn"
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                        + Нов трансфер
                    </button>
                )}
            </div>

            {/* ── ИЗБОР НА СРЕДСТВО ──────────────────────────────────────────── */}
            <div className="assets-filters-container">
                <select
                    value={selectedAssetId}
                    onChange={(e) => setSelectedAssetId(e.target.value)}
                    className="assets-status-select"
                    style={{ minWidth: "320px" }}
                >
                    <option value="">— Избери средство за преглед на историјата —</option>
                    {assets.map((a) => (
                        <option key={a.id} value={a.id}>
                            {a.inventoryNumber} — {a.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* ── ИНФО КАРТИЧКА ЗА ИЗБРАНОТО СРЕДСТВО ───────────────────────── */}
            {selectedAsset && (
                <div style={{
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    padding: "1rem 1.25rem",
                    marginBottom: "1rem",
                    display: "flex",
                    gap: "2rem",
                    flexWrap: "wrap",
                    fontSize: "0.875rem",
                    color: "#475569",
                }}>
                    <span><strong>Инв. број:</strong> {selectedAsset.inventoryNumber}</span>
                    <span><strong>Назив:</strong> {selectedAsset.name}</span>
                    <span><strong>Локација:</strong> {selectedAsset.locationName}</span>
                    <span>
                        <strong>Одговорно лице:</strong>{" "}
                        {selectedAsset.employeeName ?? "Магацин"}
                    </span>
                    <span>
                        <strong>Статус:</strong>{" "}
                        <StatusBadge status={selectedAsset.status} />
                    </span>
                </div>
            )}

            {/* ── ТАБЕЛА СО ИСТОРИЈА ─────────────────────────────────────────── */}
            <div className="assets-table-wrapper">
                {!selectedAssetId ? (
                    <p className="assets-status-message empty">
                        Избери средство за да ја видиш историјата на трансфери.
                    </p>
                ) : isLoadingTransfers ? (
                    <p className="assets-status-message loading">Вчитување...</p>
                ) : error ? (
                    <p className="assets-status-message error">{error}</p>
                ) : transfers.length === 0 ? (
                    <p className="assets-status-message empty">
                        Нема евидентирани трансфери за ова средство.
                    </p>
                ) : (
                    <table className="assets-table">
                        <thead>
                            <tr className="assets-thead-tr">
                                <th style={thStyle}>Датум</th>
                                <th style={thStyle}>Од вработен</th>
                                <th style={thStyle}>До вработен</th>
                                <th style={thStyle}>Од локација</th>
                                <th style={thStyle}>До локација</th>
                                <th style={thStyle}>Извршил</th>
                                <th style={thStyle}>Белешка</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transfers.map((t) => (
                                <tr key={t.id} className="assets-tbody-tr">
                                    <td style={tdStyle}>
                                        {new Date(t.transferDate).toLocaleDateString("mk-MK", {
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </td>
                                    <td style={tdStyle}>{t.fromEmployeeName ?? "Магацин"}</td>
                                    <td style={tdStyle}>{t.toEmployeeName ?? "Магацин"}</td>
                                    <td style={tdStyle}>{t.fromLocationName ?? "—"}</td>
                                    <td style={tdStyle}>{t.toLocationName ?? "—"}</td>
                                    <td style={{ ...tdStyle, color: "#64748b", fontSize: "0.82rem" }}>
                                        {t.performedBy}
                                    </td>
                                    <td style={{ ...tdStyle, color: "#64748b", fontSize: "0.82rem" }}>
                                        {t.notes ?? "—"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* ── MODAL ЗА НОВ ТРАНСФЕР ─────────────────────────────────────── */}
            {showForm && (
                <TransferModal
                    assets={assets}
                    preselectedAssetId={selectedAssetId ? parseInt(selectedAssetId) : null}
                    onClose={() => setShowForm(false)}
                    onSaved={handleTransferSaved}
                />
            )}
        </div>
    );
}

// ─── Мал badge за статус (иста логика како AssetsPage) ──────────────────────
function StatusBadge({ status }) {
    const map = {
        New: { label: "Ново", color: "#313539" },
        Good: { label: "Исправно", color: "#313539" },
        Damaged: { label: "Оштетено", color: "#854d0e" },
        WriteOff: { label: "Отпишано", color: "#991b1b" },
    };
    const s = map[status] ?? { label: status, color: "#475569" };
    return (
        <span style={{
            background: "#F9FAFB",
            color: s.color,
            padding: "2px 8px",
            borderRadius: "4px",
            fontSize: "0.8rem",
            fontWeight: "500",
        }}>
            {s.label}
        </span>
    );
}

// ─── Modal за нов трансфер ───────────────────────────────────────────────────
function TransferModal({ assets, preselectedAssetId, onClose, onSaved }) {
    const [form, setForm] = useState({
        assetId: preselectedAssetId ?? "",
        toEmployeeId: "",
        toLocationId: "",
        notes: "",
    });

    const [employees, setEmployees] = useState([]);
    const [locations, setLocations] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Прикажи тековна состојба на избраното средство
    const selectedAsset = assets.find((a) => a.id === parseInt(form.assetId));

    useEffect(() => {
        Promise.all([
            getEmployees().catch(() => []),
            getLocations().catch(() => []),
        ]).then(([emps, locs]) => {
            setEmployees(emps);
            setLocations(locs);
        });
    }, []);

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async () => {
        if (!form.assetId) {
            setError("Мора да се избере средство.");
            return;
        }
        if (!form.toEmployeeId && !form.toLocationId) {
            setError("Мора да се избере ново одговорно лице или нова локација.");
            return;
        }

        try {
            setIsSubmitting(true);
            const payload = {
                assetId: parseInt(form.assetId),
                // Се користи точното име од C# DTO-то (ToEmployeeId)
                toEmployeeId: form.toEmployeeId ? parseInt(form.toEmployeeId) : null,
                // Ако не е избрана нова локација, ја праќаме моменталната локација на средството 
                // за да не пратиме null, бидејќи во Asset.cs е задолжително поле (int)
                toLocationId: form.toLocationId ? parseInt(form.toLocationId) : selectedAsset.locationId,
                notes: form.notes || ""
            };

            await createTransfer(payload);

            onSaved();
        } catch {
            setError("Грешка при зачувување на трансферот.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                {/* Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Нов Трансфер</h2>
                    <button onClick={onClose} className="modal-close-btn">✕</button>
                </div>

                <div className="modal-body">
                    {error && (
                        <div className="modal-error-alert">⚠️ {error}</div>
                    )}

                    {/* Избор на средство */}
                    <div className="form-group">
                        <label className="form-label">Средство *</label>
                        <select
                            name="assetId"
                            value={form.assetId}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="">— Избери средство —</option>
                            {assets.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.inventoryNumber} — {a.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Тековна состојба */}
                    {selectedAsset && (
                        <div style={{
                            background: "#f1f5f9",
                            border: "1px solid #e2e8f0",
                            borderRadius: "6px",
                            padding: "0.75rem 1rem",
                            marginBottom: "0.5rem",
                            fontSize: "0.82rem",
                            color: "#475569",
                            lineHeight: 1.7,
                        }}>
                            <strong>Тековна состојба:</strong><br />
                            Локација: <strong>{selectedAsset.locationName}</strong><br />
                            Одговорно лице: <strong>{selectedAsset.employeeName ?? "Магацин"}</strong>
                        </div>
                    )}

                    {/* Ново одговорно лице */}
                    <div className="form-group">
                        <label className="form-label">Ново одговорно лице</label>
                        <select
                            name="toEmployeeId"
                            value={form.toEmployeeId}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="">— Без промена / Магацин —</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.firstName} {e.lastName} — {e.department ?? "без оддел"}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Нова локација */}
                    <div className="form-group">
                        <label className="form-label">Нова локација</label>
                        <select
                            name="toLocationId"
                            value={form.toLocationId}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="">— Без промена —</option>
                            {locations.map((l) => (
                                <option key={l.id} value={l.id}>
                                    {l.building} — {l.room}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Белешка */}
                    <div className="form-group last">
                        <label className="form-label">Белешка (опционално)</label>
                        <input
                            type="text"
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            placeholder="Причина за пренос, документ, итн."
                            className="modal-form-input"
                            autoComplete="off"
                        />
                    </div>

                    {/* Копчиња */}
                    <div className="modal-actions">
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="modal-submit-btn"
                            style={{ cursor: isSubmitting ? "not-allowed" : "pointer" }}
                            onMouseEnter={(e) => {
                                if (!isSubmitting) {
                                    e.target.style.setProperty("--hover-bg", "#dc2626");
                                    e.target.style.setProperty("--hover-text", "#FFFFFF");
                                }
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.removeProperty("--hover-bg");
                                e.target.style.removeProperty("--hover-text");
                            }}
                        >
                            {isSubmitting ? "Зачувување..." : "Потврди трансфер"}
                        </button>
                        <button
                            onClick={onClose}
                            className="modal-cancel-btn"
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
            </div>
        </div>
    );
}

export default TransfersPage;