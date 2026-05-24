// src/pages/AssetsPage.jsx
// Glavna stranica za prikaz i upravuvanje so sredstva (Assets)
import { useState, useEffect } from "react";
import { getAssets, deleteAsset } from "../services/assetService";
import { useAuth } from "../hooks/useAuth";
import QrCodeModal from "../components/QrCodeModal";
import { getCategories } from "../services/categoryService";
import { getLocations } from "../services/locationService";
import { getEmployees } from "../services/employeeService";

function AssetsPage() {
    // --- DEFINIRANJE NA SOSTOJBA (STATE) ---
    const { user } = useAuth(); // Podatoci za najaveniot korisnik od Auth kontekstot
    const [assets, setAssets] = useState([]); // Lista na sredstva vchitana od API
    const [isLoading, setIsLoading] = useState(true); // Indikator za vchituvanje (loading spinner)
    const [error, setError] = useState(null); // Chuva poraka ako povikot kon API ne uspee
    const [search, setSearch] = useState(""); // Vrednost od poleto za prebaruvanje
    const [statusFilter, setStatusFilter] = useState(""); // Izbran status od dropdown menito
    const [showForm, setShowForm] = useState(false); // Kontrola za prikaz na modalot za dodavanje
    const [selectedAssetForQr, setSelectedAssetForQr] = useState(null); // Go chuva objektot na sredstvoto za koe treba da se generira QR kod
    const [selectedForBatch, setSelectedForBatch] = useState([]); // Niza od ID-a na sredstva selektirani za grupna akcija (batch processing)

    // Proverka na ulogi: Samo Admin i Staff mozat da pravat promeni (Add/Delete)
    const isAdminOrStaff =
        user?.roles?.includes("Inventory-Admin") ||
        user?.roles?.includes("Inventory-Staff");


    // Funkcija za zemanje na podatocite od bekenot
    const fetchAssets = async () => {
        try {
            setIsLoading(true);
            const data = await getAssets(); // Povik do asertService.js
            setAssets(data); // Polnenje na niza so sredstva
        } catch {
            setError("Грешка при вчитување на средствата.");
        } finally {
            setIsLoading(false); // Iskluchuvanje na loading porakata
        }
    };

    // --- EFEKTI (EFFECTS) ---
    // Se povikuva samo ednash pri montiranje na komponentata
    useEffect(() => {
        void fetchAssets(); // eslint-disable-line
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

    // Funkcija za grupno pechatenje na QR kodovi za selektiranite sredstva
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

    // --- LOGIKA ZA FILTRIRANJE NA KLIENTOT ---
    // Ova se izvrshuva pri sekoja promena na 'search' ili 'statusFilter'
    const filtered = assets.filter((a) => {
        const matchSearch =
            a.name.toLowerCase().includes(search.toLowerCase()) ||
            a.inventoryNumber.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter ? a.status === statusFilter : true;
        return matchSearch && matchStatus;
    });

    return (
        <div>
            {/* --- HEADER SEKCIJA --- */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                    <h1 style={{ color: "#000000", margin: 0 }}>Средства</h1>
                    <p style={{ color: "#6B7280", margin: "1rem 0 0", fontSize: "0.9rem" }}>
                        Преглед и управување со инвентарот на УГД.
                    </p>
                </div>
                {/* Prikazhi go kopcheto samo ako korisnikot ima uloga */}
                {isAdminOrStaff && (
                    <button
                        onClick={() => setShowForm(true)}
                        style={{
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.6rem 1.2rem",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "500",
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
                        + Додавање средство
                    </button>
                )}
            </div>

            {/* --- KONTROLI ZA FILTRIRANJE --- */}
            <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
                <input
                    type="text"
                    placeholder="Пребарувај по име или инвентарен број..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: 1, padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                        borderRadius: "6px", fontSize: "0.9rem", background: "#FFFFFF", color: "#000000",
                    }}
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={{
                        padding: "0.5rem 1rem", border: "1px solid #dc2626",
                        borderRadius: "6px", fontSize: "0.9rem", background: "var(--hover-bg, #FFFFFF)",
                        color: "var(--hover-text, #dc2626)", cursor: "pointer",
                    }}

                >
                    <option value="">Сите статуси</option>
                    <option value="New">Ново</option>
                    <option value="Good">Исправно</option>
                    <option value="Damaged">Оштетено</option>
                    <option value="WriteOff">Отпишано</option>
                </select>
            </div>

            {/* Batch Print - OVDE */}
            {selectedForBatch.length > 0 && (
                <div style={{ marginBottom: "1rem" }}>
                    <button
                        onClick={handleBatchPrint}
                        style={{
                            background: "var(--hover-bg, #FFFFFF)",
                            color: "var(--hover-text, #dc2626)",
                            border: "1px solid #dc2626",
                            padding: "0.6rem 1.2rem",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "600",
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
                        Печати QR кодови за {selectedForBatch.length} средства
                    </button>
                </div>
            )}

            {/* --- TABELA SO PODATOCI --- */}
            <div style={{ background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden", overflowX: "auto" }}>
                {isLoading ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>Вчитување...</p>
                ) : error ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#dc2626" }}>{error}</p>
                ) : filtered.length === 0 ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>Нема средства за приказ.</p>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f1f5f9", borderBottom: "2px solid #e2e8f0" }}>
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
                                <tr key={asset.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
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
                                        <span style={{
                                            padding: "0.2rem 0.6rem", borderRadius: "999px",
                                            fontSize: "0.8rem", fontWeight: "600",
                                            background: statusColor(asset.status).bg,
                                            color: statusColor(asset.status).text,
                                        }}>
                                            {statusLabel(asset.status)}
                                        </span>
                                    </td>
                                    {/* QR kopce */}
                                    <td style={tdStyle}>
                                        <button
                                            onClick={() => setSelectedAssetForQr(asset)}
                                            style={{
                                                background: "var(--hover-bg, #FFFFFF)",
                                                color: "var(--hover-text, #dc2626)",
                                                border: "1px solid #dc2626",
                                                padding: "0.3rem 0.7rem",
                                                borderRadius: "4px",
                                                cursor: "pointer",
                                                fontSize: "0.8rem",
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
                                            QR
                                        </button>
                                    </td>
                                    {isAdminOrStaff && (
                                        <td style={tdStyle}>
                                            <button
                                                onClick={() => handleDelete(asset.id)}
                                                style={{
                                                    background: "var(--hover-bg, #FFFFFF)",
                                                    color: "var(--hover-text, #dc2626)",
                                                    border: "1px solid #dc2626",
                                                    padding: "0.3rem 0.7rem",
                                                    borderRadius: "4px",
                                                    cursor: "pointer",
                                                    fontSize: "0.8rem",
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

            {/* --- PRIKAZ NA MODALOT ZA DODAVANJE --- */}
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

// --- POMOSHNI FUNKCII I STILOVI ---

function statusLabel(status) {
    const map = { New: "Ново", Good: "Исправно", Damaged: "Оштетено", WriteOff: "Отпишано" };
    return map[status] ?? status;
}

function statusColor(status) {
    const map = {
        New: { bg: "#F9FAFB", text: "#313539" },
        Good: { bg: "#F9FAFB", text: "#313539" },
        Damaged: { bg: "#F9FAFB", text: "#854d0e" },
        WriteOff: { bg: "#F9FAFB", text: "#991b1b" },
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
            });
            onSaved();
        } catch {
            setError("Грешка при зачувување.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Стил за input полиња
    const inputStyle = {
        width: "100%", padding: "0.5rem 0.75rem",
        border: "1px solid #D1D5DB", borderRadius: "6px",
        fontSize: "0.9rem", boxSizing: "border-box",
        background: "#FFFFFF", color: "#313539",
    };

    return (
        <div style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center",
            justifyContent: "center", zIndex: 1000,
        }}>
            <div style={{
                background: "white", borderRadius: "12px",
                width: "520px", maxHeight: "90vh", overflowY: "auto",
                boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}>
                {/* Modal Header */}
                <div style={{
                    padding: "1.25rem 1.5rem",
                    borderBottom: "1px solid #F3F4F6",
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center",
                }}>
                    <h2 style={{ margin: 0, color: "#313539", fontSize: "1.1rem" }}>
                        Додај Ново Средство
                    </h2>
                    <button onClick={onClose} style={{
                        background: "none", border: "none",
                        fontSize: "1.3rem", cursor: "pointer", color: "#6B7280",
                    }}>✕</button>
                </div>

                <div style={{ padding: "1.5rem" }}>
                    {error && (
                        <div style={{
                            background: "#FFF1F1", border: "1px solid #FECACA",
                            borderRadius: "6px", padding: "0.75rem",
                            color: "#D92027", fontSize: "0.85rem", marginBottom: "1rem",
                        }}>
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
                        <div key={f.name} style={{ marginBottom: "0.85rem" }}>
                            <label style={{
                                display: "block", fontSize: "0.82rem",
                                fontWeight: "600", color: "#374151", marginBottom: "4px",
                            }}>
                                {f.label}
                            </label>
                            <input
                                type={f.type}
                                name={f.name}
                                value={form[f.name]}
                                onChange={handleChange}
                                placeholder={f.placeholder}
                                style={inputStyle}
                                autoComplete="one-time-code"
                            />
                        </div>
                    ))}

                    {/* Dropdown — Категорија */}
                    <div style={{ marginBottom: "0.85rem" }}>
                        <label style={{
                            display: "block", fontSize: "0.82rem",
                            fontWeight: "600", color: "#374151", marginBottom: "4px",
                        }}>
                            Категорија *
                        </label>
                        <select
                            name="categoryId"
                            value={form.categoryId}
                            onChange={handleChange}
                            style={inputStyle}
                        >
                            <option value="">— Избери категорија —</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Dropdown — Локација */}
                    <div style={{ marginBottom: "0.85rem" }}>
                        <label style={{
                            display: "block", fontSize: "0.82rem",
                            fontWeight: "600", color: "#374151", marginBottom: "4px",
                        }}>
                            Локација *
                        </label>
                        <select
                            name="locationId"
                            value={form.locationId}
                            onChange={handleChange}
                            style={inputStyle}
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
                    <div style={{ marginBottom: "1.25rem" }}>
                        <label style={{
                            display: "block", fontSize: "0.82rem",
                            fontWeight: "600", color: "#374151", marginBottom: "4px",
                        }}>
                            Одговорно лице (опционално)
                        </label>
                        <select
                            name="employeeId"
                            value={form.employeeId}
                            onChange={handleChange}
                            style={inputStyle}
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
                    <div style={{ display: "flex", gap: "0.75rem" }}>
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
                                cursor: isSubmitting ? "not-allowed" : "pointer",
                                fontWeight: "520",
                                fontSize: "0.95rem",
                                transition: "all 0.2s"
                            }}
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
                </div>
            </div>
        </div>
    );
}

export default AssetsPage;