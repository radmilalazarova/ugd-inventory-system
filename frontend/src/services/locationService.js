// src/services/locationService.js
import { apiConfig } from "../config/authConfig";
import { apiFetch } from "./apiClient";

const isMock = false;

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



export async function getLocations() {
  return apiFetch("/locations");
}

export async function createLocation(dto) {
  return apiFetch("/locations", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function deleteLocation(id) {
  return apiFetch(`/locations/${id}`, { method: "DELETE" });
}