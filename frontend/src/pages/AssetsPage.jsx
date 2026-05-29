// src/pages/AssetsPage.jsx
// Glavna stranica za prikaz i upravuvanje so sredstva (Assets)
import { useState, useEffect } from "react";
import { getAssets, deleteAsset } from "../services/assetService";
import { useAuth } from "../hooks/useAuth";
import QrCodeModal from "../components/QrCodeModal";
import { getCategories } from "../services/categoryService";
import { getLocations } from "../services/locationService";
import { getEmployees } from "../services/employeeService";
import "../styles/assetspage.css";

function AssetsPage() {
    // --- DEFINIRANJE NA SOSTOJBA 
    const { user } = useAuth();
    const [assets, setAssets] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedAssetForQr, setSelectedAssetForQr] = useState(null);
    const [selectedForBatch, setSelectedForBatch] = useState([]);

    const isAdminOrStaff =
        user?.roles?.includes("Inventory-Admin") ||
        user?.roles?.includes("Inventory-Staff");


    const fetchAssets = async () => {
        try {
            setIsLoading(true);
            const data = await getAssets();
            setAssets(data);
        } catch {
            setError("Грешка при вчитување на средствата.");
        } finally {
            setIsLoading(false);
        }
    };

    // --- EFEKTI
    useEffect(() => {
        void fetchAssets();
    }, []);

    // Funkcija za brishenje na sredstvo
    const handleDelete = async (id) => {
        if (!window.confirm("Дали си сигурен дека сакаш да го избришеш ова средство?"))
            return;
        try {
            await deleteAsset(id);
            setAssets((prev) => prev.filter((a) => a.id !== id));
        } catch {
            alert("Грешка при бришење.");
        }
    };

    // Funkcija za grupno pecatenje na QR kodovi za selektiranite sredstva
    const handleBatchPrint = () => {
        const selectedAssets = assets.filter((a) => selectedForBatch.includes(a.id));

        const printWindow = window.open("", "_blank");
        printWindow.document.write(`
    <html>
      <head>
        <title>Batch Print QR Кодови</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
          .qr-card {
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            text-align: center;
            page-break-inside: avoid;
          }
          .qr-placeholder {
            width: 150px; height: 150px;
            background: #f1f5f9;
            display: flex; align-items: center; justify-content: center;
            margin: 0 auto 8px;
            border: 1px solid #cbd5e1;
            font-size: 12px; color: #94a3b8;
          }
          .inv-number { font-weight: 700; font-size: 14px; letter-spacing: 0.05em; }
          .asset-name { font-size: 12px; color: #64748b; margin: 4px 0; }
          .location { font-size: 11px; color: #94a3b8; }
          .ugd { font-size: 10px; color: #94a3b8; margin-top: 8px; }
          @media print {
            .grid { grid-template-columns: repeat(3, 1fr); }
          }
        </style>
      </head>
      <body>
        <h2 style="text-align:center; color:#1e3a5f; margin-bottom:20px;">
          УГД Инвентар - QR Кодови
        </h2>
        <div class="grid">
          ${selectedAssets.map((asset) => `
            <div class="qr-card">
              <div class="qr-placeholder">
                QR: ${asset.inventoryNumber}
              </div>
              <div class="inv-number">${asset.inventoryNumber}</div>
              <div class="asset-name">${asset.name}</div>
              <div class="location">${asset.locationName}</div>
              <div class="ugd">Универзитет Гоце Делчев - Штип</div>
            </div>
          `).join("")}
        </div>
        <script>window.onload = () => window.print();</script>
      </body>
    </html>
  `);
        printWindow.document.close();
    };

    // FILTRIRANJE NA KLIENTOT
    const filtered = assets.filter((a) => {
        const matchSearch =
            a.name.toLowerCase().includes(search.toLowerCase()) ||
            a.inventoryNumber.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter ? a.status === statusFilter : true;
        return matchSearch && matchStatus;
    });

    return (
        <div>
            {/* HEADER SEKCIJA */}
            <div className="assets-page-header">
                <div>
                    <h1 className="assets-page-title">Средства</h1>
                    <p className="assets-page-subtitle">
                        Преглед и управување со инвентарот на УГД.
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
                        + Додавање средство
                    </button>
                )}
            </div>

            {/* KONTROLI ZA FILTRIRANJE */}
            <div className="assets-filters-container">
                <input
                    type="text"
                    placeholder="Пребарувај по име или инвентарен број..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="assets-search-input"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="assets-status-select"
                >
                    <option value="">Сите статуси</option>
                    <option value="New">Ново</option>
                    <option value="Good">Исправно</option>
                    <option value="Damaged">Оштетено</option>
                    <option value="WriteOff">Отпишано</option>
                </select>
            </div>

            {/* Batch Print */}
            {selectedForBatch.length > 0 && (
                <div className="assets-batch-container">
                    <button
                        onClick={handleBatchPrint}
                        className="assets-batch-btn"
                        onMouseEnter={(e) => {
                            e.target.style.setProperty("--hover-bg", "#dc2626");
                            e.target.style.setProperty("--hover-text", "#FFFFFF");
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.removeProperty("--hover-bg");
                            e.target.style.removeProperty("--hover-text");
                        }}
                    >
                        Печати QR кодови за {selectedForBatch.length} средства
                    </button>
                </div>
            )}

            {/*TABELA SO PODATOCI*/}
            <div className="assets-table-wrapper">
                {isLoading ? (
                    <p className="assets-status-message loading">Вчитување...</p>
                ) : error ? (
                    <p className="assets-status-message error">{error}</p>
                ) : filtered.length === 0 ? (
                    <p className="assets-status-message empty">Нема средства за приказ.</p>
                ) : (
                    <table className="assets-table">
                        <thead>
                            <tr className="assets-thead-tr">
                                <th style={thStyle}>
                                    <input type="checkbox" onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedForBatch(filtered.map((a) => a.id));
                                        } else {
                                            setSelectedForBatch([]);
                                        }
                                    }}
                                        checked={selectedForBatch.length === filtered.length && filtered.length > 0}
                                    />
                                </th>
                                <th style={thStyle}>Инв. Број</th>
                                <th style={thStyle}>Име</th>
                                <th style={thStyle}>Категорија</th>
                                <th style={thStyle}>Локација</th>
                                <th style={thStyle}>Вработен</th>
                                <th style={thStyle}>Статус</th>
                                <th style={thStyle}>QR</th>
                                {isAdminOrStaff && <th style={thStyle}>Акции</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((asset) => (
                                <tr key={asset.id} className="assets-tbody-tr">
                                    <td style={tdStyle}>
                                        <input
                                            type="checkbox"
                                            checked={selectedForBatch.includes(asset.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedForBatch((prev) => [...prev, asset.id]);
                                                } else {
                                                    setSelectedForBatch((prev) => prev.filter((id) => id !== asset.id));
                                                }
                                            }}
                                        />
                                    </td>
                                    <td style={tdStyle}>{asset.inventoryNumber}</td>
                                    <td style={tdStyle}>{asset.name}</td>
                                    <td style={tdStyle}>{asset.categoryName}</td>
                                    <td style={tdStyle}>{asset.locationName}</td>
                                    <td style={tdStyle}>{asset.employeeName ?? "Magacin"}</td>
                                    <td style={tdStyle}>
                                        <span
                                            className="assets-status-badge"
                                            style={{
                                                background: statusColor(asset.status).bg,
                                                color: statusColor(asset.status).text,
                                            }}
                                        >
                                            {statusLabel(asset.status)}
                                        </span>
                                    </td>
                                    {/* QR kopce */}
                                    <td style={tdStyle}>
                                        <button
                                            onClick={() => setSelectedAssetForQr(asset)}
                                            className="assets-action-btn"
                                            onMouseEnter={(e) => {
                                                e.target.style.setProperty("--hover-bg", "#dc2626");
                                                e.target.style.setProperty("--hover-text", "#FFFFFF");
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.removeProperty("--hover-bg");
                                                e.target.style.removeProperty("--hover-text");
                                            }}
                                        >
                                            QR
                                        </button>
                                    </td>
                                    {isAdminOrStaff && (
                                        <td style={tdStyle}>
                                            <button
                                                onClick={() => handleDelete(asset.id)}
                                                className="assets-action-btn"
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

            {/* PRIKAZ NA MODALOT ZA DODAVANJE  */}
            {showForm && (
                <AddAssetModal
                    onClose={() => setShowForm(false)}
                    onSaved={() => { setShowForm(false); fetchAssets(); }}
                />
            )}
            {selectedAssetForQr && (
                <QrCodeModal
                    asset={selectedAssetForQr}
                    onClose={() => setSelectedAssetForQr(null)}
                />
            )}
        </div>
    );
}

//- POMOSNI FUNKCII

function statusLabel(status) {
    const map = { New: "Ново", Good: "Исправно", Damaged: "Оштетено", WriteOff: "Отпишано" };
    return map[status] ?? status;
}

function statusColor(status) {
    const map = {
        New: { bg: "#F9FAFB", text: "#313539" },
        Good: { bg: "#F9FAFB", text: "#313539" },
        Damaged: { bg: "#F9FAFB", text: "#313539" },
        WriteOff: { bg: "#F9FAFB", text: "#313539" },
    };
    return map[status] ?? { bg: "#f1f5f9", text: "#475569" };
}

const thStyle = { padding: "0.75rem 1rem", textAlign: "left", fontSize: "0.85rem", fontWeight: "600", color: "#475569" };
const tdStyle = { padding: "0.75rem 1rem", fontSize: "0.9rem", color: "#1e293b" };

// --- KOMPONENTA ZA MODALOT (ADD ASSET FORM) ---

function AddAssetModal({ onClose, onSaved }) {
    const [form, setForm] = useState({
        name: "",
        description: "",
        inventoryNumber: "",
        purchaseDate: "",
        purchaseValue: "",
        supplier: "",
        categoryId: "",
        locationId: "",
        employeeId: "",
        status: "New",
    });

    // Листи за dropdown менијата
    const [categories, setCategories] = useState([]);
    const [locations, setLocations] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Вчитај ги dropdown опциите при отворање на modal-от
    useEffect(() => {
        Promise.all([
            getCategories().catch(() => []),
            getLocations().catch(() => []),
            getEmployees().catch(() => []),
        ]).then(([cats, locs, emps]) => {
            setCategories(cats);
            setLocations(locs);
            setEmployees(emps);
        });
    }, []);

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async () => {
        if (!form.name || !form.purchaseDate || !form.categoryId || !form.locationId) {
            setError("Име, датум, категорија и локација се задолжителни!!.");
            return;
        }
        try {
            setIsSubmitting(true);
            const { createAsset } = await import("../services/assetService");
            await createAsset({
                name: form.name,
                description: form.description || null,
                inventoryNumber: form.inventoryNumber || null,
                purchaseDate: new Date(form.purchaseDate).toISOString(),
                purchaseValue: form.purchaseValue ? parseFloat(form.purchaseValue) : null,
                supplier: form.supplier || null,
                categoryId: parseInt(form.categoryId),
                locationId: parseInt(form.locationId),
                employeeId: form.employeeId ? parseInt(form.employeeId) : null,
                status: form.status, // ← Се праќа кон API
            });
            onSaved();
        } catch (err) {
            console.error("Грешка при зачувување:", err);
            // Ова ќе ти каже точно дали е Бад Рекуест, Дупликат или нешто трето:
            const msg = err?.response?.data?.message || err?.message || "Грешка при зачувување.";
            setError(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                {/* Modal Header */}
                <div className="modal-header">
                    <h2 className="modal-title">
                        Додај Ново Средство
                    </h2>
                    <button onClick={onClose} className="modal-close-btn">✕</button>
                </div>

                <div className="modal-body">
                    {error && (
                        <div className="modal-error-alert">
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Текстуални полиња */}
                    {[
                        { label: "Име *", name: "name", type: "text", placeholder: "Лаптоп Dell XPS 15" },
                        { label: "Опис", name: "description", type: "text", placeholder: "Опционален опис" },
                        { label: "Инвентарен број", name: "inventoryNumber", type: "text", placeholder: "Автоматски ако е празно" },
                        { label: "Датум на набавка *", name: "purchaseDate", type: "date" },
                        { label: "Набавна вредност (МКД)", name: "purchaseValue", type: "number", placeholder: "0.00" },
                        { label: "Добавувач", name: "supplier", type: "text", placeholder: "Назив на добавувач" },
                    ].map((f) => (
                        <div key={f.name} className="form-group">
                            <label className="form-label">
                                {f.label}
                            </label>
                            <input
                                type={f.type}
                                name={f.name}
                                value={form[f.name]}
                                onChange={handleChange}
                                placeholder={f.placeholder}
                                className="modal-form-input"
                                autoComplete="one-time-code"
                            />
                        </div>
                    ))}

                    {/* Dropdown — Состојба на средството */}
                    <div className="form-group">
                        <label className="form-label">
                            Состојба *
                        </label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="New">Ново</option>
                            <option value="Good">Исправно</option>
                            <option value="Damaged">Оштетено</option>
                            <option value="WriteOff">Отпишано</option>
                        </select>
                    </div>

                    {/* Dropdown — Категорија */}
                    <div className="form-group">
                        <label className="form-label">
                            Категорија *
                        </label>
                        <select
                            name="categoryId"
                            value={form.categoryId}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="">— Избери категорија —</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Dropdown — Локација */}
                    <div className="form-group">
                        <label className="form-label">
                            Локација *
                        </label>
                        <select
                            name="locationId"
                            value={form.locationId}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="">— Избери локација —</option>
                            {locations.map((l) => (
                                <option key={l.id} value={l.id}>
                                    {l.building} — {l.room}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Dropdown — Вработен */}
                    <div className="form-group last">
                        <label className="form-label">
                            Одговорно лице (опционално)
                        </label>
                        <select
                            name="employeeId"
                            value={form.employeeId}
                            onChange={handleChange}
                            className="modal-form-input"
                        >
                            <option value="">— Магацин (без задолжување) —</option>
                            {employees.map((e) => (
                                <option key={e.id} value={e.id}>
                                    {e.firstName} {e.lastName} — {e.department ?? "без оддел"}
                                </option>
                            ))}
                        </select>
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
                            {isSubmitting ? "Зачувување..." : "Зачувај средство"}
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

export default AssetsPage;
