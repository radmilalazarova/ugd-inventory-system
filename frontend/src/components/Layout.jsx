// src/components/Layout.jsx
import Sidebar from "./Sidebar";
import "../styles/layout.css";

// Прима user prop од App.jsx и го проследува до Sidebar
function Layout({ children, user }) {
    return (
        <div className="layout">
            <Sidebar user={user} />
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}

export default Layout;