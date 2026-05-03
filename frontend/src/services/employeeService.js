// src/services/employeeService.js
import { apiConfig } from "../config/authConfig";

const isMock = true;

const mockEmployees = [
    {
        id: 1,
        firstName: "Marija",
        lastName: "Petrovska",
        email: "marija.petrovska@ugd.edu.mk",
        department: "IT Oddel",
        role: "Administrator",
        azureAdObjectId: "mock-001",
    },
    {
        id: 2,
        firstName: "Stefan",
        lastName: "Nikolovski",
        email: "stefan.nikolovski@ugd.edu.mk",
        department: "Stopanska Sluzba",
        role: "Referent",
        azureAdObjectId: "mock-002",
    },
    {
        id: 3,
        firstName: "Ana",
        lastName: "Todorovska",
        email: "ana.todorovska@ugd.edu.mk",
        department: "Fakultet na Informatika",
        role: "Employee",
        azureAdObjectId: "mock-003",
    },
    {
        id: 4,
        firstName: "Bojan",
        lastName: "Stojanov",
        email: "bojan.stojanov@ugd.edu.mk",
        department: "Rektorat",
        role: "Manager",
        azureAdObjectId: "mock-004",
    },
    {
        id: 5,
        firstName: "Elena",
        lastName: "Dimovska",
        email: "elena.dimovska@ugd.edu.mk",
        department: "Tehnicka Sluzba",
        role: "Commission",
        azureAdObjectId: "mock-005",
    },
];

async function apiFetch(endpoint, options = {}) {
    const token = sessionStorage.getItem("authToken");
    const response = await fetch(`${apiConfig.baseUrl}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
    if (!response.ok) throw new Error(`API greshka: ${response.status}`);
    return response.json();
}

export async function getEmployees() {
    if (isMock) return mockEmployees;
    return apiFetch("/employees");
}