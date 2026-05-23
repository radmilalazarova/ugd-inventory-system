// src/services/categoryService.js
import { apiConfig } from "../config/authConfig";
import { apiFetch } from "./apiClient";

const isMock = false;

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


export async function getCategories() {
  return apiFetch("/categories");
}

export async function createCategory(dto) {
  return apiFetch("/categories", {
    method: "POST",
    body: JSON.stringify(dto),
  });
}

export async function deleteCategory(id) {
  return apiFetch(`/categories/${id}`, { method: "DELETE" });
}