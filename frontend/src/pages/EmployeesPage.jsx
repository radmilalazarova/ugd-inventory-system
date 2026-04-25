// Minimalni komentari: Komponenta za pregled na vraboteni zadolzeni so inventar
function EmployeesPage() {
    return (
        <div className="page-container">
            <header style={{ marginBottom: "2rem" }}>
                <h1 style={{ color: "#1e3a5f", marginBottom: "1rem" }}>Вработени</h1>
                <p style={{ color: "#64748b" }}>Листа на одговорни лица и нивните задолженија.</p>
            </header>

            <section style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "8px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
            }}>
                {/* Tuka ke se vcitaat vrabotenite od tabelata Employees */}
                <p style={{ textAlign: "center", color: "#94a3b8", padding: "2rem" }}>
                    Листата на вработени ќе биде прикажана овде.
                </p>
            </section>
        </div>
    );
}

export default EmployeesPage;