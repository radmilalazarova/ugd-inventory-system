// src/pages/CategoriesPage.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import Modal from "../components/Modal";
import { getCategories, createCategory, deleteCategory } from "../services/categoryService";

function CategoriesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [error, setError]           = useState(null);
  const [search, setSearch]         = useState("");
  const [showModal, setShowModal]   = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError]   = useState(null);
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
        load();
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
      fetchCategories();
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
  const subCategories  = filtered.filter((c) => c.parentCategoryId);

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
    <div style={{ maxWidth: "900px" }}>
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "1.5rem",
      }}>
        <div>
          <h1 style={{ color: "#313539", margin: 0 }}>Категории</h1>
          <p style={{ color: "#6B7280", margin: "1rem 0 0", fontSize: "0.9rem" }}>
            Управување со категории на средствата.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowModal(true)}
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
            + Нова категорија
          </button>
        )}
      </div>

      {/* Пребарување */}
      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Пребарувај по име или опис..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
              width: "100%", padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
              borderRadius: "6px", fontSize: "0.9rem", background: "#FFFFFF", color: "#000000",
          }}
        />
      </div>

      {/* Листа */}
      {isLoading ? (
        <p style={{ textAlign: "center", padding: "2rem", color: "#6B7280" }}>
          Вчитување...
        </p>
      ) : error ? (
        <p style={{ textAlign: "center", padding: "2rem", color: "#D92027" }}>
          {error}
        </p>
      ) : (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {mainCategories.map((cat) => (
            <div key={cat.id} style={{
              background: "white", borderRadius: "12px",
              border: "1px solid #F3F4F6",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden",
            }}>
              {/* Главна категорија */}
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", padding: "1rem 1.5rem",
                borderLeft: "4px solid #D92027",
              }}>
                <div>
                  <div style={{ fontWeight: "700", color: "#313539" }}>
                    {cat.name}
                  </div>
                  {cat.description && (
                    <div style={{ fontSize: "0.85rem", color: "#6B7280", marginTop: "2px" }}>
                      {cat.description}
                    </div>
                  )}
                </div>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(cat.id)}
                    style={{
                        background: "var(--hover-bg, #FFFFFF)",
                        color: "var(--hover-text, #dc2626)",
                        border: "1px solid #dc2626",
                        padding: "0.3rem 0.7rem", borderRadius: "6px", transition: "all 0.2s",
                      cursor: "pointer", fontSize: "0.8rem", fontWeight: "520",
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
                )}
              </div>

              {/* Подкатегории */}
              {subCategories
                .filter((s) => s.parentCategoryId === cat.id)
                .map((sub) => (
                  <div key={sub.id} style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.75rem 1.5rem 0.75rem 2.5rem",
                    borderTop: "1px solid #F3F4F6",
                    background: "#F9FAFB",
                    borderLeft: "4px solid #FECACA",
                  }}>
                    <div>
                      <div style={{ fontWeight: "600", fontSize: "0.9rem", color: "#313539" }}>
                        ↳ {sub.name}
                      </div>
                      {sub.description && (
                        <div style={{ fontSize: "0.8rem", color: "#6B7280" }}>
                          {sub.description}
                        </div>
                      )}
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(sub.id)}
                                style={{
                                    background: "var(--hover-bg, #FFFFFF)",
                                    color: "var(--hover-text, #dc2626)",
                                    border: "1px solid #dc2626",
                                    padding: "0.3rem 0.7rem",
                                    borderRadius: "6px",
                                    cursor: "pointer",
                                    fontWeight: "520",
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
                    )}
                  </div>
                ))}
            </div>
          ))}

          {filtered.length === 0 && (
            <p style={{ textAlign: "center", padding: "2rem", color: "#9CA3AF" }}>
              Нема категории за приказ.
            </p>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <Modal title="Нова категорија" onClose={() => setShowModal(false)}>
          {formError && (
            <div style={{
              background: "#FFF1F1", border: "1px solid #FECACA",
              borderRadius: "6px", padding: "0.75rem",
              color: "#D92027", fontSize: "0.85rem", marginBottom: "1rem",
            }}>
              ⚠️ {formError}
            </div>
          )}

          <div style={{ marginBottom: "0.85rem"}}>
            <label style={labelStyle}>Име на категорија *</label>
            <input
              type="text"
              placeholder="пр. ИТ Опрема"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "0.85rem" }}>
            <label style={labelStyle}>Опис (опционален)</label>
            <input
              type="text"
              placeholder="Краток опис на категоријата"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "1.25rem" }}>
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
              {isSubmitting ? "Зачувување..." : "Зачувај категорија"}
            </button>
            <button
              onClick={() => setShowModal(false)}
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

export default CategoriesPage;