// src/components/Sidebar.jsx
import { NavLink } from "react-router-dom";
import { FiHome, FiPackage, FiMapPin, FiGrid, FiUsers, FiClipboard, FiBarChart2 } from "react-icons/fi";
import { FiRepeat } from "react-icons/fi";
import "../styles/sidebar.css";

const allNavItems = [
  { path: "/", label: "Почетна", icon: <FiHome />,
    roles: ["Inventory-Admin","Inventory-Staff","Inventory-Commission","Inventory-Employee","Inventory-Manager"] },
  { path: "/assets", label: "Средства", icon: <FiPackage />,
    roles: ["Inventory-Admin", "Inventory-Staff"] },
  { path: "/transfers", label: "Трансфери", icon: <FiRepeat />,
    roles: ["Inventory-Admin", "Inventory-Staff"] },
  { path: "/locations", label: "Локации", icon: <FiMapPin />,
    roles: ["Inventory-Admin", "Inventory-Staff"] },
  { path: "/categories", label: "Категории", icon: <FiGrid />,
    roles: ["Inventory-Admin"] },
  { path: "/employees", label: "Вработени", icon: <FiUsers />,
    roles: ["Inventory-Admin"] },
  { path: "/census", label: "Попис", icon: <FiClipboard />,
    roles: ["Inventory-Admin", "Inventory-Commission"] },
  { path: "/reports", label: "Извештаи", icon: <FiBarChart2 />,
    roles: ["Inventory-Admin", "Inventory-Manager", "Inventory-Staff"] },
];

// Прима user prop од Layout — не го користи useAuth директно
function Sidebar({ user }) {
  const userRoles = user?.roles ?? [];

  const visibleItems = allNavItems.filter((item) =>
    item.roles.some((role) => userRoles.includes(role))
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-title">
        МЕНИ
      </div>

      {visibleItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          className={({ isActive }) =>
          isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <span style={{ fontSize: "1rem" }}>{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}

export default Sidebar;