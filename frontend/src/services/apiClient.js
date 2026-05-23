// src/services/apiClient.js
// Централен HTTP клиент — секое барање автоматски го добива токенот
// Сите сервиси го користат ова наместо директен fetch

import { apiConfig } from "../config/authConfig";

export async function apiFetch(url, options = {}) {
  const token = sessionStorage.getItem("authToken");

  const res = await fetch(`${apiConfig.baseUrl}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "API Error");
  }

  return res.json();
}