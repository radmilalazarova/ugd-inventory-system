// Minimalni komentari: Osnovna komponenta za prikaz na sredstva
function AssetsPage() {
    return (
        <div className="page-container">
            <header style={{ marginBottom: "2rem" }}>
                <h1 style={{ color: "#1e3a5f", marginBottom: "1rem" }}>Средства</h1>
                <p style={{ color: "#64748b" }}>Преглед и управување со инвентарот на УГД.</p>
            </header>

            <section style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
                {/* Tuka ke dojde tabelata so podatoci */}
                <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>
                    Листата на сите средства ќе биде прикажана овде по поврзување со API-то.
                </p>
            </section>
        </div>
    );
}

export default AssetsPage;