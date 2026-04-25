import Sidebar from "./Sidebar";

function Layout({ children }) {
    return (
        <div style={{
            display: "flex", // Postavuva Sidebar i Main eden do drug
            minHeight: "calc(100vh - 50px)", // Ostatokot od visinata pod Navbarot
        }}>
            <Sidebar />

            <main style={{
                flex: 1, // Zidat ja popolnuva celata preostanata shirina
                padding: "2rem",
                background: "#f8fafc", // Svetla pozadina za podobra chitlivost
                overflowY: "auto", // Skroliranje samo na sodrzhinata
            }}>
                {children}
            </main>
        </div>
    );
}

export default Layout;