// Minimalni komentari: Komponenta za sproveduvanje godisen ili kvartalen popis
function CensusPage() {
    return (
        <div className="page-container">
            <header style={{ marginBottom: "2rem" }}>
                <h1 style={{ color: "#1e3a5f", marginBottom: "1rem" }}>Попис</h1>
                <p style={{ color: "#64748b" }}>Активни пописни листи и проверка на состојба.</p>
            </header>

            <section style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
                {/* Tuka ke se prikazat aktivnite popisni sesii */}
                <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>
                    Моментално нема активна пописна сесија.
                </p>
            </section>
        </div>
    );
}

export default CensusPage;