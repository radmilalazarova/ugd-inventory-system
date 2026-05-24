// src/pages/EmployeesPage.jsx
import { useState, useEffect } from "react";
import { getEmployees } from "../services/employeeService";

const roleLabel = (role) => {
    const map = {
        Administrator: "Администратор",
        Referent: "Референт за Инвентар",
        Commission: "Член на комисија",
        Employee: "Вработен",
        Manager: "Раководител",
    };
    return map[role] ?? role;
};

const roleColor = (role) => {
    const map = {
        Administrator: { bg: "#F9FAFB", text: "#313539" },
        Referent: { bg: "#F9FAFB", text: "#313539" },
        Commission: { bg: "#F9FAFB", text: "#313539" },
        Employee: { bg: "#F9FAFB", text: "#313539" },
        Manager: { bg: "#F9FAFB", text: "#313539" },
    };
    return map[role] ?? { bg: "#f1f5f9", text: "#475569" };
};

function EmployeesPage() {
    const [employees, setEmployees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");


    useEffect(() => {
    const fetchEmployees = async () => {
        try {
            setIsLoading(true);
            const data = await getEmployees();
            setEmployees(data);
        } catch {
            setError("Грешка при вчитување на вработените.");
        } finally {
            setIsLoading(false);
        }
    };

    fetchEmployees();
}, []);

    // Unikatni oddelenija za filter
    const departments = [...new Set(employees.map((e) => e.department).filter(Boolean))];

    const filtered = employees.filter((e) => {
        const matchSearch =
            e.firstName.toLowerCase().includes(search.toLowerCase()) ||
            e.lastName.toLowerCase().includes(search.toLowerCase()) ||
            e.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter ? e.role === roleFilter : true;
        const matchDept = departmentFilter ? e.department === departmentFilter : true;
        return matchSearch && matchRole && matchDept;
    });

    return (
        <div>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div>
                    <h1 style={{ color: "#1e3a5f", margin: 0 }}>Вработени</h1>
                    <p style={{ color: "#64748b", margin: "1rem 0 0", fontSize: "0.9rem" }}>
                        Преглед на вработени
                    </p>
                </div>
                <div style={{
                    background: "#DC2626", borderRadius: "8px",
                    padding: "0.5rem 1rem", fontSize: "0.85rem", color: "#FFFFFF",
                }}>
                    Вкупно: {employees.length} Вработени
                </div>
            </div>

            {/* Filtri */}
            <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
                <input
                    type="text"
                    placeholder="Пребарувај по име или e-mail..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: 1, padding: "0.5rem 1rem",
                        border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.9rem",
                        minWidth: "200px", background:"#FFFFFF", color:"#000000"
                    }}
                />
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    style={{
                        padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                        borderRadius: "6px", fontSize: "0.9rem", background:"#FFFFFF", color:"#000000"
                    }}
                >
                    <option value="">Сите улоги</option>
                    <option value="Administrator">Администратор</option>
                    <option value="Referent">Референт</option>
                    <option value="Commission">Комисија</option>
                    <option value="Manager">Раководител</option>
                    <option value="Employee">Вработен</option>
                </select>
                <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    style={{
                        padding: "0.5rem 1rem", border: "1px solid #cbd5e1",
                        borderRadius: "6px", fontSize: "0.9rem", background:"#FFFFFF", color:"#000000"
                    }}
                >
                    <option value="">Сите оделенија</option>
                    {departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                    ))}
                </select>
            </div>

            {/* Tabela */}
            <div style={{ background: "white", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "hidden" }}>
                {isLoading ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>Вчитување...</p>
                ) : error ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#dc2626" }}>{error}</p>
                ) : filtered.length === 0 ? (
                    <p style={{ textAlign: "center", padding: "2rem", color: "#94a3b8" }}>
                        Нема вработени за приказ.
                    </p>
                ) : (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f1f5f9", borderBottom: "2px solid #e2e8f0" }}>
                                <th style={thStyle}>Име и Презиме</th>
                                <th style={thStyle}>E-mail</th>
                                <th style={thStyle}>Одделение</th>
                                <th style={thStyle}>Улога</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((employee) => (
                <tr key={employee.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: "600" }}>
                      {employee.firstName} {employee.lastName}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <a
                      href={`mailto:${employee.email}`}
                      style={{ color: "#1e40af", textDecoration: "none" }}
                    >
                      {employee.email}
                    </a>
                  </td>
                  <td style={tdStyle}>{employee.department ?? "-"}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: "0.2rem 0.6rem", borderRadius: "999px",
                      fontSize: "0.8rem", fontWeight: "600",
                      background: roleColor(employee.role).bg,
                      color: roleColor(employee.role).text,
                    }}>
                      {roleLabel(employee.role)}
                    </span>
                  </td>
                </tr>
              ))}
                    </tbody>
          </table>
        )}
        </div>
    </div >
  );
}

const thStyle = {
    padding: "0.75rem 1rem", textAlign: "left",
    fontSize: "0.85rem", fontWeight: "600", color: "#475569",
};

const tdStyle = {
    padding: "0.75rem 1rem", fontSize: "0.9rem", color: "#1e293b",
};

export default EmployeesPage;