// src/services/censusService.js
import { apiConfig } from "../config/authConfig";
import { apiFetch } from "./apiClient";

const isMock = false; // Smeni na false koga Azure AD ke raboti

// Mock podatoci za development
let mockCensuses = [
    {
        id: 1,
        year: 2026,
        status: "Active",
        createdAt: "2026-05-01T00:00:00",
        completedAt: null,
        totalAssets: 3,
        scannedAssets: 1,
        foundAssets: 1,
        missingAssets: 0,
        damagedAssets: 0,
        progressPercent: 33.3,
    },
];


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