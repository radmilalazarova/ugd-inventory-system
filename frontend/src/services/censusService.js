// src/services/censusService.js
import { apiFetch } from "./apiClient";

export async function getCensuses() {
  return apiFetch("/census");
}

export async function getCensusById(id) {
  return apiFetch(`/census/${id}`);
}

export async function createCensus(dto) {
  return apiFetch("/census", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function completeCensus(id) {
  return apiFetch(`/census/${id}/complete`, { method: "PUT" });
}

export async function getCensusItems(id) {
  return apiFetch(`/census/${id}/items`);
}

export async function getMissingAssets(id) {
  return apiFetch(`/census/${id}/missing`);
}