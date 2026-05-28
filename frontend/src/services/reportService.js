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
 
// ─── Инвентарна листа ───────────────────────────────────────────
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
 
// ─── Попис ─────────────────────────────────────────────────────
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
 
// ─── Магацин (без одговорно лице) ──────────────────────────────
export async function downloadWarehousePdf() {
    const response = await apiFetch("/report/warehouse/pdf");
    const blob = await response.blob();
    downloadBlob(blob, `magacin-${formatDate()}.pdf`);
}
 
export async function downloadWarehouseExcel() {
    const response = await apiFetch("/report/warehouse/excel");
    const blob = await response.blob();
    downloadBlob(blob, `magacin-${formatDate()}.xlsx`);
}
 
// ─── Отпишани средства ─────────────────────────────────────────
export async function downloadWriteOffPdf() {
    const response = await apiFetch("/report/writeoff/pdf");
    const blob = await response.blob();
    downloadBlob(blob, `otpis-${formatDate()}.pdf`);
}
 
export async function downloadWriteOffExcel() {
    const response = await apiFetch("/report/writeoff/excel");
    const blob = await response.blob();
    downloadBlob(blob, `otpis-${formatDate()}.xlsx`);
}
 
// ─── Помошни функции ───────────────────────────────────────────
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