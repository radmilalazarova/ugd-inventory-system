// src/pages/CategoriesPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getCategories, createCategory, deleteCategory } from "../services/categoryService";

function CategoriesPage() {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        name: "",
        description: "",
        parentCategoryId: "",
    });

    const isAdmin = user?.roles?.includes("Inventory-Admin");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setIsLoading(true);
            const data = await getCategories();
            setCategories(data);
        } catch {
            setError("Грешка при вчитување на категориите..");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Дали си сигурен дека сакаш да ја избришеш оваа категорија?"))
            return;
        try {
            await deleteCategory(id);
            setCategories((prev) => prev.filter((c) => c.id !== id));
        } catch {
            alert("Грешка при бришење.");
        }
    };

    const handleSubmit = async () => {
        if (!form.name) {
            alert("Името е задолжително.");
            return;
        }
        try {
            const newCategory = await createCategory({
                name: form.name,
                description: form.description || null,
                parentCategoryId: form.parentCategoryId ? parseInt(form.parentCategoryId) : null,
            });
            setCategories((prev) => [...prev, newCategory]);
            setShowForm(false);
            setForm({ name: "", description: "", parentCategoryId: "" });
        } catch {
            alert("Грешка при зачувување.");
        }
    };

    // Filtriraj po prebaruvanje
    const filtered = categories.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.description?.toLowerCase().includes(search.toLowerCase()))
    );

    // Glavni kategorii (bez roditel)
    const mainCategories = filtered.filter((c) => c.parentCategoryId === null);
    // Podkategorii
    const subCategories = filtered.filter((c) => c.parentCategoryId !== null);

    return (
        <div>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                    <h1 style={{ color: "#1e3a5f", margin: 0 }}>Категории</h1>
                    <p style={{ color: "#64748b", margin: "1rem 0 0" }}>
                        Управување со категории на средствата.
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setShowForm(true)}
                        style={{
                            background: "#1e40af", color: "white", border: "none",
                            padding: "0.6rem 1.2rem", borderRadius: "6px",
                            cursor: "pointer", fontWeight: "600",
                        }}
                    >
                        + Додај категорија
                    </button>
                )}
            </div>

            {/* Forma za dodavanje */}
            {showForm && (
                <div style={{
                    background: "white", borderRadius: "8px", padding: "1.5rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)", marginBottom: "1.5rem",
                }}>
                    <h2 style={{ margin: "0 0 1rem", color: "#1e3a5f" }}>Додај нова категорија</h2>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        <div>
                            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.3rem", color: "#475569" }}>
                                Име *
                            </label>
                            <input
                                type="text"
                                placeholder="пр. IT Опрема"
                                value={form.name}
                                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                                style={{
                                    width: "100%", padding: "0.5rem",
                                    border: "1px solid #cbd5e1", borderRadius: "6px",
                                    fontSize: "0.9rem", boxSizing: "border-box",
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.3rem", color: "#475569" }}>
                                Родител категорија(опционално)
                            </label>
                            <select
                                value={form.parentCategoryId}
                                onChange={(e) => setForm((prev) => ({ ...prev, parentCategoryId: e.target.value }))}
                                style={{
                                    width: "100%", padding: "0.5rem",
                                    border: "1px solid #cbd5e1", borderRadius: "6px",
                                    fontSize: "0.9rem", boxSizing: "border-box",
                                }}
                            >
                                <option value="">Нема (главна категорија)</option>
                                {mainCategories.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div style={{ gridColumn: "1 / -1" }}>
                            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.3rem", color: "#475569" }}>
                                Опис
                            </label>
                            <input
                                type="text"
                                placeholder="Опис на категоријата..."
                                value={form.description}
                                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                                style={{
                                    width: "100%", padding: "0.5rem",
                                    border: "1px solid #cbd5e1", borderRadius: "6px",
                                    fontSize: "0.9rem", boxSizing: "border-box",
                                }}
                            />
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
                            Зачувај
                        </button>
                        <button
                            onClick={() => setShowForm(false)}
                            style={{
                                background: "#f1f5f9", color: "#475569",
                                border: "1px solid #cbd5e1", padding: "0.6rem 1.2rem",
                                borderRadius: "6px", cursor: "pointer",
                            }}
                        >
                            Откажи
                        </button>
                    </div>
                </div>
            )}

            {/* Prebaruvanje */}
            <div style={{ marginBottom: "1rem" }}>
                <input
                    type="text"
                    placeholder="Пребарувај по име или опис..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        width: "100%", padding: "0.5rem 1rem",
                        border: "1px solid #cbd5e1", borderRadius: "6px",
                        fontSize: "0.9rem", boxSizing: "border-box",
                    }}
                />
            </div>

            {isLoading ? (
                <p style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>Вчитување...</p>
            ) : error ? (
                <p style={{ textAlign: "center", padding: "2rem", color: "#dc2626" }}>{error}</p>
            ) : (
                <div style={{ display: "grid", gap: "1rem" }}>
                    {/* Glavni kategorii */}
                    {mainCategories.map((category) => (
                        <div key={category.id} style={{
                            background: "white", borderRadius: "8px",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden",
                        }}>
                            {/* Glavna kategorija */}
                            <div style={{
                                display: "flex", justifyContent: "space-between", alignItems: "center",
                                padding: "1rem 1.5rem",
                                borderLeft: "4px solid #1e40af",
                            }}>
                                <div>
                                    <div style={{ fontWeight: "700", fontSize: "1rem", color: "#1e3a5f" }}>
                                        {category.name}
                                    </div>
                                    {category.description && (
                                        <div style={{ fontSize: "0.85rem", color: "#64748b", marginTop: "0.25rem" }}>
                                            {category.description}
                                        </div>
                                    )}
                                </div>
                                {isAdmin && (
                                    <button
                                        onClick={() => handleDelete(category.id)}
                                        style={{
                                            background: "#dc2626", color: "white", border: "none",
                                            padding: "0.3rem 0.7rem", borderRadius: "4px",
                                            cursor: "pointer", fontSize: "0.8rem",
                                        }}
                                    >
                                        Избриши
                                    </button>
                                )}
                            </div>

                            {/* Podkategorii */}
                            {subCategories
                                .filter((s) => s.parentCategoryId === category.id)
                                .map((sub) => (
                                    <div key={sub.id} style={{
                                        display: "flex", justifyContent: "space-between", alignItems: "center",
                                        padding: "0.75rem 1.5rem 0.75rem 2.5rem",
                                        borderTop: "1px solid #e2e8f0",
                                        background: "#f8fafc",
                                        borderLeft: "4px solid #93c5fd",
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: "600", fontSize: "0.9rem", color: "#1e3a5f" }}>
                                                ↳ {sub.name}
                                            </div>
                                            {sub.description && (
                                                <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                                                    {sub.description}
                                                </div>
                                            )}
                                        </div>
                                        {isAdmin && (
                                            <button
                                                onClick={() => handleDelete(sub.id)}
                                                style={{
                                                    background: "#dc2626", color: "white", border: "none",
                                                    padding: "0.3rem 0.7rem", borderRadius: "4px",
                                                    cursor: "pointer", fontSize: "0.8rem",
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
                        <p style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                            Нема категории за приказ.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

export default CategoriesPage;