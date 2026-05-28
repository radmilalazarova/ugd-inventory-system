// src/services/transferService.js
import { apiFetch } from "./apiClient";

// GET /api/transfer/asset/{assetId} — историја на трансфери за конкретно средство
export async function getTransferHistory(assetId) {
    return apiFetch(`/transfer/asset/${assetId}`);
}

// GET /api/transfer/audit/{assetId} — audit log (само Admin)
export async function getAuditLog(assetId) {
    return apiFetch(`/transfer/audit/${assetId}`);
}

// POST /api/transfer — направи нов трансфер
export async function createTransfer(dto) {
    return apiFetch("/transfer", {
        method: "POST",
        body: JSON.stringify(dto),
    });
}
// dto shape:
// {
//   assetId: number,
//   toEmployeeId: number | null,
//   toLocationId: number | null,
//   notes: string | null,
// }