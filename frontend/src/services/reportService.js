// src/services/reportService.js
import { apiConfig } from "../config/authConfig";

const isMock = false; // Smeni na false koga Azure AD ke raboti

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

// Prezemanje na PDF za sredstva
export async function downloadAssetsPdf() {
    if (isMock) {
        alert("PDF download ke raboti koga ke se povrzeme so API.");
        return;
    }
    const response = await apiFetch("/report/assets/pdf");
    const blob = await response.blob();
    downloadBlob(blob, `inventar-${formatDate()}.pdf`);
}

// Prezemanje na Excel za sredstva
export async function downloadAssetsExcel() {
    if (isMock) {
        alert("Excel download ke raboti koga ke se povrzeme so API.");
        return;
    }
    const response = await apiFetch("/report/assets/excel");
    const blob = await response.blob();
    downloadBlob(blob, `inventar-${formatDate()}.xlsx`);
}

// Prezemanje na PDF za popis
export async function downloadCensusPdf(censusId) {
    if (isMock) {
        alert("PDF download ke raboti koga ke se povrzeme so API.");
        return;
    }
    const response = await apiFetch(`/report/census/${censusId}/pdf`);
    const blob = await response.blob();
    downloadBlob(blob, `popis-${censusId}-${formatDate()}.pdf`);
}

// Prezemanje na Excel za popis
export async function downloadCensusExcel(censusId) {
    if (isMock) {
        alert("Excel download ke raboti koga ke se povrzeme so API.");
        return;
    }
    const response = await apiFetch(`/report/census/${censusId}/excel`);
    const blob = await response.blob();
    downloadBlob(blob, `popis-${censusId}-${formatDate()}.xlsx`);
}

// Helper - prezemanje na blob kako fajl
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