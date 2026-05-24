// src/services/categoryService.js
import { apiFetch } from "./apiClient";


export async function getCategories() {
  return apiFetch("/categories");
}

export async function createCategory(dto) {
  return apiFetch("/categories", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function deleteCategory(id) {
  return apiFetch(`/categories/${id}`, { method: "DELETE" });
}