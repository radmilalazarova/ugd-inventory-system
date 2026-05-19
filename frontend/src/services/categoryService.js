// src/services/categoryService.js
import { apiConfig } from "../config/authConfig";

const isMock = true;

let mockCategories = [
    {
        id: 1,
        name: "IT Опрема",
        description: "Компјутери, Лаптопи, Монитори, Принтери, Проектори",
        parentCategoryId: null,
        parentCategoryName: null,
    },
    {
        id: 2,
        name: "Лаптопи",
        description: "Преносни компјутери",
        parentCategoryId: 1,
        parentCategoryName: "IT Oprema",
    },
    {
        id: 3,
        name: "Канцелариски мебел",
        description: "Столови, Маси, Клупи, Полици",
        parentCategoryId: null,
        parentCategoryName: null,
    },
    {
        id: 4,
        name: "Аудиовизуелна ОпремаAudiovizuelna Oprema",
        description: "Телевизори, Звучници, Камери",
        parentCategoryId: null,
        parentCategoryName: null,
    },
    {
        id: 5,
        name: "Лабораториска опрема",
        description: "Опрема за лаборатории",
        parentCategoryId: null,
        parentCategoryName: null,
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

export async function getCategories() {
  if (isMock) return mockCategories;
  const token = sessionStorage.getItem("authToken");
  const res = await fetch(`${apiConfig.baseUrl}/categories`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function createCategory(dto) {
    if (isMock) {
        const parent = mockCategories.find((c) => c.id === dto.parentCategoryId);
        const newCategory = {
            ...dto,
            id: mockCategories.length + 1,
            parentCategoryName: parent?.name ?? null,
        };
        mockCategories.push(newCategory);
        return newCategory;
    }
    return apiFetch("/categories", { method: "POST", body: JSON.stringify(dto) });
}

export async function deleteCategory(id) {
    if (isMock) {
        const index = mockCategories.findIndex((c) => c.id === id);
        if (index !== -1) mockCategories.splice(index, 1);
        return { message: "Izbrisano." };
    }
    return apiFetch(`/categories/${id}`, { method: "DELETE" });
}