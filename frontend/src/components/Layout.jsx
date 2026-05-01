// src/components/Layout.jsx
import { useState } from "react";
import Sidebar from "./Sidebar";

function Layout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div style={{ display: "flex", minHeight: "calc(100vh - 50px)", position: "relative" }}>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    style={{
                        position: "fixed", inset: 0,
                        background: "rgba(0,0,0,0.5)",
                        zIndex: 10,
                        display: "none",
                    }}
                    className="mobile-overlay"
                />
            )}

            {/* Sidebar */}
            <div className={`sidebar-wrapper ${sidebarOpen ? "open" : ""}`}>
                <Sidebar onClose={() => setSidebarOpen(false)} />
            </div>

            {/* Main content */}
            <main style={{
                flex: 1,
                padding: "1.5rem",
                background: "#f8fafc",
                overflowY: "auto",
                overflowX: "auto",
                minWidth: 0,
            }}>
                {/* Hamburger kopce za mobile */}
                <button
                    className="hamburger"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    ☰
                </button>

                {children}
            </main>
        </div>
    );
}

export default Layout;