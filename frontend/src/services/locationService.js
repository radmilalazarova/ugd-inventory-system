// src/services/locationService.js
import { apiFetch } from "./apiClient";

export async function getLocations() {
  return apiFetch("/locations");
}

export async function createLocation(dto) {
  return apiFetch("/locations", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function deleteLocation(id) {
  return apiFetch(`/locations/${id}`, { method: "DELETE" });
}