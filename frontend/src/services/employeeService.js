// src/services/employeeService.js
import { apiConfig } from "../config/authConfig";
import { apiFetch } from "./apiClient";

const isMock = false;

const mockEmployees = [
    {
        id: 1,
        firstName: "Marija",
        lastName: "Petrovska",
        email: "marija.petrovska@ugd.edu.mk",
        department: "IT Оддел",
        role: "Administrator",
        azureAdObjectId: "mock-001",
    },
    {
        id: 2,
        firstName: "Stefan",
        lastName: "Nikolovski",
        email: "stefan.nikolovski@ugd.edu.mk",
        department: "Стопанска служба",
        role: "Referent",
        azureAdObjectId: "mock-002",
    },
    {
        id: 3,
        firstName: "Ana",
        lastName: "Todorovska",
        email: "ana.todorovska@ugd.edu.mk",
        department: "Факултет за информатика",
        role: "Employee",
        azureAdObjectId: "mock-003",
    },
    {
        id: 4,
        firstName: "Bojan",
        lastName: "Stojanov",
        email: "bojan.stojanov@ugd.edu.mk",
        department: "Ректорат",
        role: "Manager",
        azureAdObjectId: "mock-004",
    },
    {
        id: 5,
        firstName: "Elena",
        lastName: "Dimovska",
        email: "elena.dimovska@ugd.edu.mk",
        department: "Техничка служба",
        role: "Commission",
        azureAdObjectId: "mock-005",
    },
];



export async function getEmployees() {
  return apiFetch("/employees");
}

export async function createEmployee(dto) {
  return apiFetch("/employees", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function updateEmployee(id, dto) {
  return apiFetch(`/employees/${id}`, {
    method: "PUT",
    body: JSON.stringify(dto),
  });
}

export async function deleteEmployee(id) {
  return apiFetch(`/employees/${id}`, { method: "DELETE" });
}