// src/config/mockAuth.js
// Лажен корисник за development тестирање
// Го бришеме кога IT администраторот ќе го одобри Azure AD

export const mockUser = {
  name: "Тест Корисник",
  username: "test@ugd.edu.mk",
  localAccountId: "mock-user-123",
    roles: ["Inventory-Admin"],
};

export const isMockAuth = true; // Смени на false кога Azure AD ќе работи