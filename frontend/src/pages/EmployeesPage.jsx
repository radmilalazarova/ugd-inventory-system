// src/pages/EmployeesPage.jsx
import { useState, useEffect } from "react";
import { getEmployees } from "../services/employeeService";
import "../styles/EmployeesPage.css"; // Импорт на стиловите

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

        void fetchEmployees(); // eslint-disable-line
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
        <div className="employees-container">
            {/* Header */}
            <div className="employees-header">
                <div>
                    <h1 className="employees-title">Вработени</h1>
                    <p className="employees-subtitle">Преглед на вработени</p>
                </div>
                <div className="counter-badge">
                    Вкупно: {employees.length} Вработени
                </div>
            </div>

            {/* Filtri */}
            <div className="filters-container">
                <input
                    type="text"
                    placeholder="Пребарувај по име или e-mail..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-input"
                />
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="filter-select"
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
                    className="filter-select"
                >
                    <option value="">Сите оделенија</option>
                    {departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                    ))}
                </select>
            </div>

            {/* Tabela */}
            <div className="table-wrapper">
                {isLoading ? (
                    <p className="status-text" style={{ color: "#64748b" }}>Вчитување...</p>
                ) : error ? (
                    <p className="status-text" style={{ color: "#dc2626" }}>{error}</p>
                ) : filtered.length === 0 ? (
                    <p className="status-text" style={{ color: "#94a3b8" }}>
                        Нема вработени за приказ.
                    </p>
                ) : (
                    <table className="employees-table">
                        <thead>
                            <tr className="th-row">
                                <th className="table-th">Име и Презиме</th>
                                <th className="table-th">E-mail</th>
                                <th className="table-th">Одделение</th>
                                <th className="table-th">Улога</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((employee) => (
                                <tr key={employee.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                                    <td className="table-td">
                                        <div className="employee-name">
                                            {employee.firstName} {employee.lastName}
                                        </div>
                                    </td>
                                    <td className="table-td">
                                        <a
                                            href={`mailto:${employee.email}`}
                                            className="employee-email-link"
                                        >
                                            {employee.email}
                                        </a>
                                    </td>
                                    <td className="table-td">{employee.department ?? "-"}</td>
                                    <td className="table-td">
                                        <span
                                            className="role-badge"
                                            style={{
                                                background: roleColor(employee.role).bg,
                                                color: roleColor(employee.role).text,
                                            }}
                                        >
                                            {roleLabel(employee.role)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default EmployeesPage;