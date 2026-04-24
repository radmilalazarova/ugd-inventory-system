// src/config/authConfig.js
// Ова е конфигурацијата за Azure AD автентикација

export const msalConfig = {
  auth: {
    // Овие вредности ги добиваш од Azure Portal → App Registration
    clientId: "c7e5997f-6f17-4626-93d5-8ac2d0ac0486",
    authority: "https://login.microsoftonline.com/44e77a94-f072-4e8f-821a-fc2dc02cc65d",
    redirectUri: "http://localhost:5173", // Каде се враќа по login
  },
  cache: {
    // Каде се чуваат токените — sessionStorage е побезбедно од localStorage
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: false,
  },
};

// Кои права ги бараме од корисникот при логирање
export const loginRequest = {
  scopes: [
    "openid",        // Основни информации за корисникот
    "profile",       // Име, email
    "User.Read",     // Читање на Azure AD профил
  ],
};

// URL на нашиот backend API
export const apiConfig = {
  baseUrl: "http://localhost:5167/api",
};