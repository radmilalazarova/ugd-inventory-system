// src/services/assetService.js
import { apiFetch } from "./apiClient";


export async function getAssets() {
  return apiFetch("/assets");
}

export async function getAssetById(id) {
  return apiFetch(`/assets/${id}`);
}

export async function createAsset(dto) {
  return apiFetch("/assets", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function updateAsset(id, dto) {
  return apiFetch(`/assets/${id}`, {
    method: "PUT",
    body: JSON.stringify(dto),
  });
}

export async function deleteAsset(id) {
  return apiFetch(`/assets/${id}`, { method: "DELETE" });
}

export async function getAssetQrCode(id) {
  return apiFetch(`/assets/${id}/qrcode`);
}