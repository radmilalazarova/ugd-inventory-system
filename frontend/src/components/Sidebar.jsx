// src/components/Sidebar.jsx
// Лева навигација — прикажува линкови според улогата на корисникот
// Боите се усогласени со УГД: #58595B (сива), #D92027 (активна)

import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Секој item има: патека, назив, икона (emoji) и дозволени улоги
const allNavItems = [
  {
    path: "/",
    label: "Почетна",
    icon: "",
    roles: ["Inventory-Admin","Inventory-Staff","Inventory-Commission",
            "Inventory-Employee","Inventory-Manager"],
  },
  {
    path: "/assets",
    label: "Средства",
    icon: "",
    roles: ["Inventory-Admin", "Inventory-Staff"],
  },
  {
    path: "/locations",
    label: "Локации",
    icon: "",
    roles: ["Inventory-Admin", "Inventory-Staff"],
  },
  {
    path: "/categories",
    label: "Категории",
    icon: "",
    roles: ["Inventory-Admin"],
  },
  {
    path: "/employees",
    label: "Вработени",
    icon: "",
    roles: ["Inventory-Admin"],
  },
  {
    path: "/census",
    label: "Попис",
    icon: "",
    roles: ["Inventory-Admin", "Inventory-Commission"],
  },
  {
    path: "/reports",
    label: "Извештаи",
    icon: "",
    roles: ["Inventory-Admin", "Inventory-Manager", "Inventory-Staff"],
  },
];

function Sidebar() {
  const { user } = useAuth();
  const userRoles = user?.roles ?? [];

  const visibleItems = allNavItems.filter((item) =>
    item.roles.some((role) => userRoles.includes(role))
  );

  return (
    <aside style={{
      width: "220px",
      minHeight: "calc(100vh - 63px)", // 63px = висина на Navbar
      background: "#FFFFFF",
      borderRight: "1px solid #E5E7EB",
      padding: "1rem 0",
      flexShrink: 0,
      boxShadow: "2px 0 4px rgba(0,0,0,0.04)",
    }}>
      {/* Наслов на менито */}
      <div style={{
        padding: "0 1.5rem 0.75rem",
        fontSize: "0.7rem",
        fontWeight: "700",
        color: "#9CA3AF",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        borderBottom: "1px solid #F3F4F6",
        marginBottom: "0.5rem",
      }}>
        МЕНИ
      </div>

      {visibleItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          style={({ isActive }) => ({
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0.65rem 1.5rem",
            color: isActive ? "#D92027" : "#58595B",
            background: isActive ? "#FFF1F1" : "transparent",
            textDecoration: "none",
            fontWeight: isActive ? "600" : "400",
            fontSize: "0.9rem",
            borderLeft: isActive
              ? "3px solid #D92027"
              : "3px solid transparent",
            transition: "all 0.15s ease",
          })}
          onMouseOver={e => {
            if (!e.currentTarget.classList.contains("active")) {
              e.currentTarget.style.background = "#F9FAFB";
              e.currentTarget.style.color = "#313539";
            }
          }}
          onMouseOut={e => {
            if (!e.currentTarget.classList.contains("active")) {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#58595B";
            }
          }}
        >
          <span style={{ fontSize: "1rem" }}>{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}

export default Sidebar;