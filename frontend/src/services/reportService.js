// src/services/reportService.js
import { apiConfig } from "../config/authConfig";

async function apiFetch(endpoint) {
    const token = sessionStorage.getItem("authToken");
    const response = await fetch(`${apiConfig.baseUrl}${endpoint}`, {
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (!response.ok) throw new Error(`API greshka: ${response.status}`);
    return response;
}

export async function downloadAssetsPdf() {
    const response = await apiFetch("/report/assets/pdf");
    const blob = await response.blob();
    downloadBlob(blob, `inventar-${formatDate()}.pdf`);
}

export async function downloadAssetsExcel() {
    const response = await apiFetch("/report/assets/excel");
    const blob = await response.blob();
    downloadBlob(blob, `inventar-${formatDate()}.xlsx`);
}

export async function downloadCensusPdf(censusId) {
    const response = await apiFetch(`/report/census/${censusId}/pdf`);
    const blob = await response.blob();
    downloadBlob(blob, `popis-${censusId}-${formatDate()}.pdf`);
}

export async function downloadCensusExcel(censusId) {
    const response = await apiFetch(`/report/census/${censusId}/excel`);
    const blob = await response.blob();
    downloadBlob(blob, `popis-${censusId}-${formatDate()}.xlsx`);
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function formatDate() {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, "0")}${String(now.getMonth() + 1).padStart(2, "0")}${now.getFullYear()}`;
}