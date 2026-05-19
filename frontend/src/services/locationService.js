// src/services/locationService.js
import { apiConfig } from "../config/authConfig";

const isMock = true;

const mockLocations = [
    {
        id: 1,
        building: "Zgrada A",
        floor: "Kat 1",
        room: "Kancelarija 101",
        type: "Office",
    },
    {
        id: 2,
        building: "Zgrada A",
        floor: "Kat 2",
        room: "Sala 201",
        type: "Hall",
    },
    {
        id: 3,
        building: "Zgrada B",
        floor: "Prizemje",
        room: "Magacin",
        type: "Warehouse",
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

export async function getLocations() {
  if (isMock) return mockLocations;
  const token = sessionStorage.getItem("authToken");
  const res = await fetch(`${apiConfig.baseUrl}/locations`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function createLocation(dto) {
    if (isMock) {
        const newLocation = { ...dto, id: mockLocations.length + 1 };
        mockLocations.push(newLocation);
        return newLocation;
    }
    return apiFetch("/locations", { method: "POST", body: JSON.stringify(dto) });
}

export async function deleteLocation(id) {
    if (isMock) {
        const index = mockLocations.findIndex((l) => l.id === id);
        if (index !== -1) mockLocations.splice(index, 1);
        return { message: "Izbrisano." };
    }
    return apiFetch(`/locations/${id}`, { method: "DELETE" });
}