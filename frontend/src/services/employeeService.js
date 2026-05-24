// src/services/employeeService.js
import { apiFetch } from "./apiClient";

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