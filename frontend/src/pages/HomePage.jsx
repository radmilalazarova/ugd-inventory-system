// src/pages/HomePage.jsx
import { useAuth } from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { getAssets } from "../services/assetService";
import "../styles/homepage.css";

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
            .catch(() => { })
            .finally(() => setIsLoading(false));
    }, []);

    const roleName = user?.roles?.[0]?.replace("Inventory-", "") ?? "Корисник";

    const StatusBadge = ({ status }) => {
        const map = {
            Active: { label: "Активно" },
            Good: { label: "Исправно" },
            New: { label: "Ново" },
            Damaged: { label: "Оштетено" },
            WriteOff: { label: "Отпишано" },
        };
        const s = map[status] ?? { label: status };
        return <span className="status-badge">{s.label}</span>;
    };

    const statCards = [
        { label: "Вкупно средства", value: stats.total, icon: <FiPackage size={28} /> },
        { label: "Исправни", value: stats.active, icon: <FiCheckCircle size={28} /> },
        { label: "Оштетени", value: stats.damaged, icon: <FiAlertTriangle size={28} /> },
        { label: "Отпишани", value: stats.writeOff, icon: <FiXCircle size={28} /> },
    ];

    return (
        <div className="home-page">

            {/* ── Добредојде банер ── */}
            <div className="welcome-banner">
                <div className="welcome-banner-red-line" />
                <div className="welcome-banner-circle-1" />
                <div className="welcome-banner-circle-2" />

                <div className="welcome-banner-left">
                    <div className="welcome-banner-user">
                        <div className="welcome-banner-avatar">
                            {(user?.name ?? "К")[0].toUpperCase()}
                        </div>
                        <div>
                            <p className="welcome-banner-greeting">Добредојде назад,</p>
                            <h1 className="welcome-banner-name">{user?.name ?? "Корисник"}</h1>
                        </div>
                    </div>
                    <div className="welcome-banner-badges">
                        <span className="badge-role">
                            <RiAdminLine size={12} />
                            {roleName}
                        </span>
                        <span className="badge-email">
                            <HiOutlineOfficeBuilding size={12} />
                            {user?.email ?? user?.username ?? "—"}
                        </span>
                    </div>
                </div>

                <div className="welcome-banner-right">
                    <div className="welcome-banner-date-row">
                        <BsCalendarDate size={18} color="#D92027" />
                        <div className="welcome-banner-date">
                            {new Date().toLocaleDateString("mk-MK", { day: "numeric", month: "short" })}
                        </div>
                    </div>
                    <div className="welcome-banner-weekday">
                        {new Date().toLocaleDateString("mk-MK", { weekday: "long", year: "numeric" })}
                    </div>
                </div>
            </div>

            {/* ── Статистички картички ── */}
            <div className="stats-grid-home">
                {statCards.map((stat) => (
                    <div key={stat.label} className="stat-card">
                        <div className="stat-card-icon">{stat.icon}</div>
                        <div className="stat-card-value">
                            {isLoading
                                ? <div className="stat-card-skeleton" />
                                : stat.value}
                        </div>
                        <div className="stat-card-label">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* ── Последно додадени средства ── */}
            <div className="recent-table">
                <div className="recent-table-header">
                    <div className="recent-table-title-wrap">
                        <div className="recent-table-icon-wrap">
                            <FiPackage size={18} color="#313539" />
                        </div>
                        <div>
                            <h2 className="recent-table-title">Последно додадени средства</h2>
                            <p className="recent-table-subtitle">Последните 5 средства во системот</p>
                        </div>
                    </div>
                    <span className="recent-table-badge">УГД ИНВЕНТАР</span>
                </div>

                {isLoading ? (
                    <div className="recent-table-skeleton">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="recent-table-skeleton-row" />
                        ))}
                    </div>
                ) : recentAssets.length === 0 ? (
                    <div className="recent-table-empty">
                        <FiPackage size={40} color="#D1D5DB" />
                        <p>Нема средства во системот.</p>
                    </div>
                ) : (
                    <div className="recent-table-wrap">
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead>
                                <tr className="recent-table-head">
                                    {["Инв. Број", "Назив", "Категорија", "Локација", "Статус"].map((h) => (
                                        <th key={h}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recentAssets.map((asset) => (
                                    <tr key={asset.id} className="recent-table-row">
                                        <td className="recent-table-inv">{asset.inventoryNumber}</td>
                                        <td className="recent-table-name">{asset.name}</td>
                                        <td>{asset.categoryName}</td>
                                        <td>{asset.locationName}</td>
                                        <td><StatusBadge status={asset.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="recent-table-footer">
                    Универзитет Гоце Делчев — Штип · Систем за управување со инвентар
                </div>
            </div>
        </div>
    );
}

export default HomePage;