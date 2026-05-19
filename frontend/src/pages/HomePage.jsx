// src/pages/HomePage.jsx
import { useAuth } from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { getAssets } from "../services/assetService";

// React Icons — SVG икони од популарни библиотеки
import { FiPackage, FiCheckCircle, FiAlertTriangle, FiXCircle } from "react-icons/fi";
import { HiOutlineOfficeBuilding } from "react-icons/hi";
import { BsCalendarDate } from "react-icons/bs";
import { RiAdminLine } from "react-icons/ri";

function HomePage() {
  const { user } = useAuth();

  const [stats, setStats] = useState({ total: 0, active: 0, damaged: 0, writeOff: 0 });
  const [recentAssets, setRecentAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAssets()
      .then((assets) => {
        setStats({
          total: assets.length,
          active: assets.filter((a) => a.status === "Active" || a.status === "Good").length,
          damaged: assets.filter((a) => a.status === "Damaged").length,
          writeOff: assets.filter((a) => a.status === "WriteOff").length,
        });
        setRecentAssets(assets.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const roleName = user?.roles?.[0]?.replace("Inventory-", "") ?? "Корисник";

  const StatusBadge = ({ status }) => {
    const map = {
      Active:   { label: "Активно",   bg: "#DCFCE7", color: "#16A34A" },
      Good:     { label: "Исправно",  bg: "#DCFCE7", color: "#16A34A" },
      New:      { label: "Ново",      bg: "#DBEAFE", color: "#1D4ED8" },
      Damaged:  { label: "Оштетено", bg: "#FEF9C3", color: "#CA8A04" },
      WriteOff: { label: "Отпишано", bg: "#FEE2E2", color: "#DC2626" },
    };
    const s = map[status] ?? { label: status, bg: "#F3F4F6", color: "#6B7280" };
    return (
      <span style={{
        background: s.bg, color: s.color,
        padding: "2px 10px", borderRadius: "999px",
        fontSize: "0.75rem", fontWeight: "600",
      }}>
        {s.label}
      </span>
    );
  };

  // Статистички картички конфигурација
  const statCards = [
    {
      label: "Вкупно средства",
      value: stats.total,
      icon: <FiPackage size={28} />,
      color: "#313539",
      bg: "#F9FAFB",
      border: "#E5E7EB",
      iconBg: "#F3F4F6",
    },
    {
      label: "Активни",
      value: stats.active,
      icon: <FiCheckCircle size={28} />,
      color: "#16A34A",
      bg: "#F0FDF4",
      border: "#86EFAC",
      iconBg: "#DCFCE7",
    },
    {
      label: "Оштетени",
      value: stats.damaged,
      icon: <FiAlertTriangle size={28} />,
      color: "#D97706",
      bg: "#FFFBEB",
      border: "#FDE68A",
      iconBg: "#FEF3C7",
    },
    {
      label: "Отпишани",
      value: stats.writeOff,
      icon: <FiXCircle size={28} />,
      color: "#D92027",
      bg: "#FFF1F1",
      border: "#FECACA",
      iconBg: "#FEE2E2",
    },
  ];

  return (
    <div style={{ padding: "2rem", maxWidth: "1100px" }}>

      {/* ── Добредојде банер ─────────────────────────────── */}
      <div style={{
        background: "linear-gradient(135deg, #313539 0%, #58595B 100%)",
        borderRadius: "16px",
        padding: "2rem 2.5rem",
        marginBottom: "2rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 4px 20px rgba(49,53,57,0.18)",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Горна црвена линија */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: "4px", background: "#D92027",
        }} />

        {/* Декоративни кругови */}
        <div style={{
          position: "absolute", right: "-40px", top: "-40px",
          width: "180px", height: "180px", borderRadius: "50%",
          background: "rgba(217,32,39,0.08)",
        }} />
        <div style={{
          position: "absolute", right: "60px", bottom: "-60px",
          width: "140px", height: "140px", borderRadius: "50%",
          background: "rgba(255,255,255,0.04)",
        }} />

        {/* Лево — корисник */}
        <div style={{ zIndex: 1 }}>
          {/* Икона + поздрав */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
            {/* Аватар со иницијали */}
            <div style={{
              width: "52px", height: "52px",
              background: "#D92027",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.2rem", fontWeight: "700", color: "white",
              border: "3px solid rgba(255,255,255,0.15)",
            }}>
              {/* Прва буква од името */}
              {(user?.name ?? "К")[0].toUpperCase()}
            </div>
            <div>
              <p style={{ color: "#9CA3AF", margin: 0, fontSize: "0.8rem" }}>
                Добредојде назад,
              </p>
              <h1 style={{
                color: "#FFFFFF", margin: 0,
                fontSize: "1.5rem", fontWeight: "700", lineHeight: 1.2,
              }}>
                {user?.name ?? "Корисник"}
              </h1>
            </div>
          </div>

          {/* Badges */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <span style={{
              background: "#D92027", color: "white",
              padding: "4px 12px", borderRadius: "999px",
              fontSize: "0.75rem", fontWeight: "700",
              display: "flex", alignItems: "center", gap: "5px",
            }}>
              <RiAdminLine size={12} />
              {roleName}
            </span>
            <span style={{
              background: "rgba(255,255,255,0.1)", color: "#D1D5DB",
              padding: "4px 12px", borderRadius: "999px",
              fontSize: "0.75rem",
              display: "flex", alignItems: "center", gap: "5px",
            }}>
              <HiOutlineOfficeBuilding size={12} />
              {user?.email ?? user?.username ?? "—"}
            </span>
          </div>
        </div>

        {/* Десно — датум */}
        <div style={{
          textAlign: "right", color: "#9CA3AF", zIndex: 1,
        }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "flex-end",
            gap: "8px", marginBottom: "4px",
          }}>
            <BsCalendarDate size={18} color="#D92027" />
            <div style={{
              fontSize: "2rem", fontWeight: "800",
              color: "white", lineHeight: 1,
            }}>
              {new Date().toLocaleDateString("mk-MK", {
                day: "numeric", month: "short",
              })}
            </div>
          </div>
          <div style={{ color: "#9CA3AF", fontSize: "0.82rem" }}>
            {new Date().toLocaleDateString("mk-MK", {
              weekday: "long", year: "numeric",
            })}
          </div>
        </div>
      </div>

      {/* ── Статистички картички ──────────────────────────── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "1rem",
        marginBottom: "2rem",
      }}>
        {statCards.map((stat) => (
          <div key={stat.label} style={{
            background: stat.bg,
            border: `1px solid ${stat.border}`,
            borderRadius: "12px",
            padding: "1.25rem 1.5rem",
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            transition: "transform 0.2s, box-shadow 0.2s",
            cursor: "default",
          }}
          onMouseOver={e => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.1)";
          }}
          onMouseOut={e => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.05)";
          }}
          >
            {/* Икона во кружен контејнер */}
            <div style={{
              width: "48px", height: "48px",
              background: stat.iconBg,
              borderRadius: "12px",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: stat.color,
            }}>
              {stat.icon}
            </div>

            {/* Број */}
            <div style={{
              fontSize: "2.2rem", fontWeight: "800",
              color: stat.color, lineHeight: 1,
            }}>
              {isLoading ? (
                <div style={{
                  width: "60px", height: "36px",
                  background: "#E5E7EB",
                  borderRadius: "6px",
                  animation: "pulse 1.5s infinite",
                }} />
              ) : stat.value}
            </div>

            {/* Лабела */}
            <div style={{
              fontSize: "0.82rem", color: "#6B7280", fontWeight: "500",
            }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Последно додадени средства ─────────────────── */}
      <div style={{
        background: "white",
        borderRadius: "12px",
        border: "1px solid #F3F4F6",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{
          padding: "1rem 1.5rem",
          borderBottom: "1px solid #F3F4F6",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {/* Икона пред насловот */}
            <div style={{
              width: "36px", height: "36px",
              background: "#FFF1F1",
              borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <FiPackage size={18} color="#D92027" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: "700", color: "#313539" }}>
                Последно додадени средства
              </h2>
              <p style={{ margin: 0, fontSize: "0.78rem", color: "#9CA3AF" }}>
                Последните 5 средства во системот
              </p>
            </div>
          </div>

          {/* УГД badge */}
          <span style={{
            background: "#FFF1F1", color: "#D92027",
            padding: "4px 12px", borderRadius: "999px",
            fontSize: "0.72rem", fontWeight: "700",
            border: "1px solid #FECACA",
            letterSpacing: "0.03em",
          }}>
            УГД ИНВЕНТАР
          </span>
        </div>

        {/* Табела */}
        {isLoading ? (
          // Skeleton loading редови
          <div style={{ padding: "1rem 1.5rem" }}>
            {[1,2,3].map((i) => (
              <div key={i} style={{
                height: "40px", background: "#F9FAFB",
                borderRadius: "6px", marginBottom: "8px",
                animation: "pulse 1.5s infinite",
              }} />
            ))}
          </div>
        ) : recentAssets.length === 0 ? (
          <div style={{
            padding: "3rem", textAlign: "center",
            color: "#9CA3AF", fontSize: "0.9rem",
          }}>
            <FiPackage size={40} color="#D1D5DB" style={{ marginBottom: "8px" }} />
            <p>Нема средства во системот.</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #F3F4F6" }}>
                {["Инв. Број", "Назив", "Категорија", "Локација", "Статус"].map((h) => (
                  <th key={h} style={{
                    padding: "0.65rem 1.25rem",
                    textAlign: "left",
                    fontSize: "0.72rem", fontWeight: "700",
                    color: "#6B7280",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentAssets.map((asset, i) => (
                <tr
                  key={asset.id}
                  style={{
                    borderBottom: i < recentAssets.length - 1
                      ? "1px solid #F9FAFB" : "none",
                    transition: "background 0.15s",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "#FAFAFA")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{
                    padding: "0.85rem 1.25rem",
                    fontSize: "0.8rem",
                    fontFamily: "monospace",
                    color: "#6B7280",
                  }}>
                    {asset.inventoryNumber}
                  </td>
                  <td style={{
                    padding: "0.85rem 1.25rem",
                    fontSize: "0.88rem",
                    fontWeight: "600",
                    color: "#313539",
                  }}>
                    {asset.name}
                  </td>
                  <td style={{
                    padding: "0.85rem 1.25rem",
                    fontSize: "0.85rem",
                    color: "#6B7280",
                  }}>
                    {asset.categoryName}
                  </td>
                  <td style={{
                    padding: "0.85rem 1.25rem",
                    fontSize: "0.85rem",
                    color: "#6B7280",
                  }}>
                    {asset.locationName}
                  </td>
                  <td style={{ padding: "0.85rem 1.25rem" }}>
                    <StatusBadge status={asset.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Footer */}
        <div style={{
          padding: "0.65rem 1.5rem",
          borderTop: "1px solid #F3F4F6",
          background: "#F9FAFB",
          fontSize: "0.75rem",
          color: "#9CA3AF",
          textAlign: "center",
        }}>
          Универзитет Гоце Делчев — Штип · Систем за управување со инвентар
        </div>
      </div>

      {/* CSS анимација за skeleton loading */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

export default HomePage;