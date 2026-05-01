// src/services/assetService.js
// Servis za komunikacija so Assets API

import { apiConfig } from "../config/authConfig";

// Centralna funkcija za site API povici. 
// Avtomatski go dodava Bearer tokenot od sessionStorage i se spravuva so osnovni greshki.
async function apiFetch(endpoint, options = {}) {
    const token = sessionStorage.getItem("authToken");

    const response = await fetch(`${apiConfig.baseUrl}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            // Ako imame token, go stavame vo Authorization header-ot
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    // Proverka dali povikot e uspeshen (status 200-299)
    if (!response.ok) {
        throw new Error(`API greshka: ${response.status}`);
    }

    // Vrakjanje na rezultatot kako JSON objekt
    return response.json();
}

// Povik do GET /api/assets - ja vrakja listata na site sredstva za tabelata vo React
export async function getAssets() {
    return apiFetch("/assets");
}

// Povik do GET /api/assets/{id} - se koristi za detalniot prikaz na edno sredstvo
export async function getAssetById(id) {
    return apiFetch(`/assets/${id}`);
}

// Povik do POST /api/assets - ja isprakja formata za novo sredstvo do bekenot
export async function createAsset(dto) {
    return apiFetch("/assets", {
        method: "POST",
        body: JSON.stringify(dto),
    });
}

// Povik do PUT /api/assets/{id} - se koristi pri editiranje na podatocite za sredstvoto
export async function updateAsset(id, dto) {
    return apiFetch(`/assets/${id}`, {
        method: "PUT",
        body: JSON.stringify(dto),
    });
}

// Povik do DELETE /api/assets/{id} - bara brishenje na sredstvo (dostapno samo za Admin)
export async function deleteAsset(id) {
    return apiFetch(`/assets/${id}`, {
        method: "DELETE",
    });
}

// Povik do specijalniot endpoint za generiranje na QR kod slika/podatoci
export async function getAssetQrCode(id) {
    return apiFetch(`/assets/${id}/qrcode`);
}