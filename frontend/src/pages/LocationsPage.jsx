// Minimalni komentari: Osnovna komponenta za lokacii
function LocationsPage() {
    return (
        <div className="page-container">
            <header style={{ marginBottom: "2rem" }}>
                <h1 style={{ color: "#1e3a5f", marginBottom: "1rem" }}>Локации</h1>
                <p style={{ color: "#64748b" }}>Преглед на објекти и простории на Универзитетот.</p>
            </header>

            <section style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
                {/* Tuka ke se prikazat lokaciite povleceni od API-to */}
                <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>
                    Листата на локации ќе биде прикажана овде.
                </p>
            </section>
        </div>
    );
}

export default LocationsPage;