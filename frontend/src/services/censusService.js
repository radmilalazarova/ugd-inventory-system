// src/services/censusService.js
import { apiConfig } from "../config/authConfig";

const isMock = true; // Smeni na false koga Azure AD ke raboti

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

export async function getCensuses() {
    if (isMock) return mockCensuses;
    return apiFetch("/census");
}

export async function getCensusById(id) {
    if (isMock) return mockCensuses.find((c) => c.id === id) ?? null;
    return apiFetch(`/census/${id}`);
}

export async function createCensus(dto) {
    if (isMock) {
        const existing = mockCensuses.find((c) => c.status === "Active");
        if (existing) throw new Error("Veke postoi aktiven popis.");
        const newCensus = {
            id: mockCensuses.length + 1,
            year: dto.year,
            status: "Active",
            createdAt: new Date().toISOString(),
            completedAt: null,
            totalAssets: 3,
            scannedAssets: 0,
            foundAssets: 0,
            missingAssets: 0,
            damagedAssets: 0,
            progressPercent: 0,
        };
        mockCensuses.push(newCensus);
        return newCensus;
    }
    return apiFetch("/census", { method: "POST", body: JSON.stringify(dto) });
}

export async function completeCensus(id) {
    if (isMock) {
        const census = mockCensuses.find((c) => c.id === id);
        if (census) {
            census.status = "Completed";
            census.completedAt = new Date().toISOString();
        }
        return { message: "Popisot e zavrsen." };
    }
    return apiFetch(`/census/${id}/complete`, { method: "PUT" });
}

export async function getCensusItems(id) {
    if (isMock) return [];
    return apiFetch(`/census/${id}/items`);
}

export async function getMissingAssets(id) {
    if (isMock) return [];
    return apiFetch(`/census/${id}/missing`);
}