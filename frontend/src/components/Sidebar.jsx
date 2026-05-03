import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const allNavItems = [
    {
        path: "/",
        label: "Почетна",
        roles: ["Inventory-Admin", "Inventory-Staff", "Inventory-Commission", "Inventory-Employee", "Inventory-Manager"],
    },
    {
        path: "/assets",
        label: "Средства",
        roles: ["Inventory-Admin", "Inventory-Staff"],
    },
    {
        path: "/locations",
        label: "Локации",
        roles: ["Inventory-Admin", "Inventory-Staff"],
    },
    {
        path: "/categories",
        label: "Категории",
        roles: ["Inventory-Admin"],
    },
    {
        path: "/employees",
        label: "Вработени",
        roles: ["Inventory-Admin"],
    },
    {
        path: "/census",
        label: "Попис",
        roles: ["Inventory-Admin", "Inventory-Commission"],
    },
    {
        path: "/reports",
        label: "Извштаи",
        roles: ["Inventory-Admin", "Inventory-Manager", "Inventory-Staff"],
    },
];

function Sidebar() {
    const { user } = useAuth();
    const userRoles = user?.roles ?? [];

    // Filtriranje na menito spored ulogite na korisnikot
    const visibleItems = allNavItems.filter((item) =>
        item.roles.some((role) => userRoles.includes(role))
    );

    return (
        <aside style={{
            width: "220px",
            minHeight: "calc(100vh - 50px)",
            background: "#1e3a5f", // UGD temna sina boja
            padding: "1rem 0",
            flexShrink: 0,
        }}>
            {visibleItems.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    style={({ isActive }) => ({
                        display: "block",
                        padding: "0.75rem 1.5rem",
                        color: isActive ? "#ffffff" : "#93c5fd",
                        background: isActive ? "#1e40af" : "transparent",
                        textDecoration: "none",
                        fontWeight: isActive ? "600" : "400",
                        borderLeft: isActive ? "4px solid #60a5fa" : "4px solid transparent",
                        transition: "all 0.2s ease-in-out",
                    })}
                >
                    {item.label}
                </NavLink>
            ))}
        </aside>
    );
}

export default Sidebar;