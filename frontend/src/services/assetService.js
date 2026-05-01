// src/services/assetService.js
import { apiConfig } from "../config/authConfig";

const isMock = true; // Smeni na false koga Azure AD ke raboti

// Mock podatoci za development
const mockAssets = [
    {
        id: 1,
        inventoryNumber: "INV-01052026-TEST01",
        name: "Dell Laptop",
        description: "Dell Latitude 5520 - 16GB RAM",
        categoryName: "IT Oprema",
        locationName: "Zgrada A - Kancelarija 101",
        employeeName: null,
        status: "New",
        purchaseDate: "2026-01-15T00:00:00",
        purchaseValue: 65000,
        supplier: "Dell Makedonija",
    },
    {
        id: 2,
        inventoryNumber: "INV-01052026-TEST02",
        name: "Office Stol",
        description: "Ergonomski stol",
        categoryName: "Kancelariski Mebel",
        locationName: "Zgrada A - Sala 201",
        employeeName: "Test Korisnik",
        status: "Good",
        purchaseDate: "2025-06-10T00:00:00",
        purchaseValue: 12000,
        supplier: "Ikea",
    },
    {
        id: 3,
        inventoryNumber: "INV-01052026-TEST03",
        name: "Projektor Epson",
        description: "Epson EB-X41",
        categoryName: "Audiovizuelna Oprema",
        locationName: "Zgrada B - Magacin",
        employeeName: null,
        status: "Damaged",
        purchaseDate: "2024-03-20T00:00:00",
        purchaseValue: 35000,
        supplier: "Epson",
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

export async function getAssets() {
    if (isMock) return mockAssets;
    return apiFetch("/assets");
}

export async function getAssetById(id) {
    if (isMock) return mockAssets.find((a) => a.id === id) ?? null;
    return apiFetch(`/assets/${id}`);
}

export async function createAsset(dto) {
    if (isMock) {
        const newAsset = {
            ...dto,
            id: mockAssets.length + 1,
            inventoryNumber: `INV-${Date.now()}`,
            status: "New",
            categoryName: "Kategorija " + dto.categoryId,
            locationName: "Lokacija " + dto.locationId,
            employeeName: null,
        };
        mockAssets.push(newAsset);
        return newAsset;
    }
    return apiFetch("/assets", { method: "POST", body: JSON.stringify(dto) });
}

export async function updateAsset(id, dto) {
    if (isMock) return { message: "Azurirano." };
    return apiFetch(`/assets/${id}`, { method: "PUT", body: JSON.stringify(dto) });
}

export async function deleteAsset(id) {
    if (isMock) {
        const index = mockAssets.findIndex((a) => a.id === id);
        if (index !== -1) mockAssets.splice(index, 1);
        return { message: "Izbrishano." };
    }
    return apiFetch(`/assets/${id}`, { method: "DELETE" });
}

export async function getAssetQrCode(id) {
    if (isMock) return { qrCode: null };
    return apiFetch(`/assets/${id}/qrcode`);
}