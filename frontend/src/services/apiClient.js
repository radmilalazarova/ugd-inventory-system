// src/services/apiClient.js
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
        // Proveri dali ima JSON vo error odgovorot
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            const err = await res.json();
            throw new Error(err.message || "API Error");
        }
        throw new Error(`API Error: ${res.status}`);
    }

    // Proveri dali ima JSON vo uspesniot odgovor
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return res.json();
    }

    return null; // 204 No Content ili slicno
}