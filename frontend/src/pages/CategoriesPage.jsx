// src/pages/CategoriesPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import Modal from "../components/Modal";
import { getCategories, createCategory, deleteCategory } from "../services/categoryService";
import "../styles/CategoriesPage.css"; // Импорт на стиловите

function CategoriesPage() {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState(null);
    const [form, setForm] = useState({
        name: "", description: "", parentCategoryId: "",
    });

    const isAdmin = user?.roles?.includes("Inventory-Admin");

    useEffect(() => {
        const load = async () => {
            try {
                setIsLoading(true);
                const data = await getCategories();
                setCategories(data);
            } catch {
                setError("Грешка при вчитување на категориите.");
            } finally {
                setIsLoading(false);
            }
        };
        void load(); // eslint-disable-line
    }, []);

    const fetchCategories = async () => {
        const data = await getCategories();
        setCategories(data);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Дали сакаш да ја избришеш оваа категорија?")) return;
        try {
            await deleteCategory(id);
            setCategories((prev) => prev.filter((c) => c.id !== id));
        } catch {
            alert("Грешка при бришење.");
        }
    };

    const handleSubmit = async () => {
        setFormError(null);
        if (!form.name) {
            setFormError("Името е задолжително.");
            return;
        }
        try {
            setIsSubmitting(true);
            await createCategory({
                name: form.name,
                description: form.description || null,
                parentCategoryId: form.parentCategoryId
                    ? parseInt(form.parentCategoryId) : null,
            });
            setShowModal(false);
            setForm({ name: "", description: "", parentCategoryId: "" });
            await fetchCategories();
        } catch {
            setFormError("Грешка при зачувување.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const filtered = categories.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.description?.toLowerCase().includes(search.toLowerCase()))
    );

    const mainCategories = filtered.filter((c) => !c.parentCategoryId);
    const subCategories = filtered.filter((c) => c.parentCategoryId);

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
        <div className="categories-container">
            {/* Header */}
            <div className="categories-header">
                <div>
                    <h1 className="categories-title">Категории</h1>
                    <p className="categories-subtitle">
                        Управување со категории на средствата.
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setShowModal(true)}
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
                        + Нова категорија
                    </button>
                )}
            </div>

            {/* Пребарување */}
            <div className="search-container">
                <input
                    type="text"
                    placeholder="Пребарувај по име или опис..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-input"
                />
            </div>

            {/* Листа */}
            {isLoading ? (
                <p className="status-text" style={{ color: "#6B7280" }}>Вчитување...</p>
            ) : error ? (
                <p className="status-text" style={{ color: "#D92027" }}>{error}</p>
            ) : (
                <div className="categories-list">
                    {mainCategories.map((cat) => (
                        <div key={cat.id} className="category-card">
                            {/* Главна категорија */}
                            <div className="main-category-row">
                                <div>
                                    <div className="category-name">{cat.name}</div>
                                    {cat.description && (
                                        <div className="category-description">{cat.description}</div>
                                    )}
                                </div>
                                {isAdmin && (
                                    <button
                                        onClick={() => handleDelete(cat.id)}
                                        className="btn-delete"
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
                                )}
                            </div>

                            {/* Подкатегории */}
                            {subCategories
                                .filter((s) => s.parentCategoryId === cat.id)
                                .map((sub) => (
                                    <div key={sub.id} className="sub-category-row">
                                        <div>
                                            <div className="sub-category-name">↳ {sub.name}</div>
                                            {sub.description && (
                                                <div className="sub-category-description">{sub.description}</div>
                                            )}
                                        </div>
                                        {isAdmin && (
                                            <button
                                                onClick={() => handleDelete(sub.id)}
                                                className="btn-delete"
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
                                        )}
                                    </div>
                                ))}
                        </div>
                    ))}

                    {filtered.length === 0 && (
                        <p className="status-text" style={{ color: "#9CA3AF" }}>Нема категории за приказ.</p>
                    )}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <Modal title="Нова категорија" onClose={() => setShowModal(false)}>
                    {formError && (
                        <div className="error-badge">
                            ⚠️ {formError}
                        </div>
                    )}

                    <div className="form-group">
                        <label style={labelStyle}>Име на категорија *</label>
                        <input
                            type="text"
                            placeholder="пр. ИТ Опрема"
                            value={form.name}
                            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                            style={inputStyle}
                        />
                    </div>

                    <div className="form-group">
                        <label style={labelStyle}>Опис (опционален)</label>
                        <input
                            type="text"
                            placeholder="Краток опис на категоријата"
                            value={form.description}
                            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                            style={inputStyle}
                        />
                    </div>

                    <div className="form-group-last">
                        <label style={labelStyle}>Родителска категорија (опционално)</label>
                        <select
                            value={form.parentCategoryId}
                            onChange={(e) => setForm((p) => ({ ...p, parentCategoryId: e.target.value }))}
                            style={inputStyle}
                        >
                            <option value="">— Главна категорија —</option>
                            {categories
                                .filter((c) => !c.parentCategoryId)
                                .map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                        </select>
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
                            {isSubmitting ? "Зачувување..." : "Зачувај категорија"}
                        </button>
                        <button
                            onClick={() => setShowModal(false)}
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

export default CategoriesPage;