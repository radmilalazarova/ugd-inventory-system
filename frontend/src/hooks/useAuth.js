// src/hooks/useAuth.js
// Централен hook за автентикација
// Го повикува /api/auth/me за да ја земе улогата на корисникот
// Сите компоненти кои треба да знаат кој е логиран го користат овој hook

import { useState, useEffect } from "react";
import { mockUser, isMockAuth } from "../config/mockAuth";
import { apiConfig } from "../config/authConfig";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    _checkAuth();
  }, []);

  const _checkAuth = async () => {
    if (isMockAuth) {
      // Development: провери дали има зачуван mock корисник
      const saved = sessionStorage.getItem("mockUser");
      if (saved) {
        setUser(JSON.parse(saved));
        setIsAuthenticated(true);
      }
      setIsLoading(false);
      return;
    }

    // Production: повикај го backend за да го земеш корисникот
    try {
      const token = sessionStorage.getItem("authToken");
      if (!token) {
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${apiConfig.baseUrl}/auth/me`, {
        headers: {
          // Испрати го JWT токенот во секој request
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error("Auth проверка неуспешна:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    if (isMockAuth) {
      // Development mock login — симулира Inventory-Admin
      const mockWithRoles = {
        ...mockUser,
        roles: ["Inventory-Admin"], // Смени за тестирање на различни улоги
        firstName: "Тест",
        lastName: "Администратор",
      };
      sessionStorage.setItem("mockUser", JSON.stringify(mockWithRoles));
      setUser(mockWithRoles);
      setIsAuthenticated(true);
      return;
    }
    // Production: Azure AD MSAL login
  };

  const logout = () => {
    sessionStorage.removeItem("mockUser");
    sessionStorage.removeItem("authToken");
    setUser(null);
    setIsAuthenticated(false);
  };

  // Помошна функција — провери дали корисникот има одредена улога
  const hasRole = (role) => {
    return user?.roles?.includes(role) ?? false;
  };

  // Провери дали корисникот има барем една од дадените улоги
  const hasAnyRole = (...roles) => {
    return roles.some((role) => hasRole(role));
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    hasRole,
    hasAnyRole,
  };
}