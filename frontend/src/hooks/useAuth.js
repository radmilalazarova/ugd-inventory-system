// src/hooks/useAuth.js
// Централен hook за автентикација со вистински JWT backend
// Повикува /api/auth/login и /api/auth/me

import { useState, useEffect } from "react";
import { apiConfig } from "../config/authConfig";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    _checkAuth();
  }, []);

  // Провери дали има зачуван токен при секое вчитување
  const _checkAuth = async () => {
    const token = sessionStorage.getItem("authToken");

    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      // Провери дали токенот е сè уште валиден
      const response = await fetch(`${apiConfig.baseUrl}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        // Токенот е истечен — избриши го
        sessionStorage.removeItem("authToken");
      }
    } catch {
      sessionStorage.removeItem("authToken");
    } finally {
      setIsLoading(false);
    }
  };

  // Login — испраќа username/password до backend
  const login = async (username, password) => {
    const response = await fetch(`${apiConfig.baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message ?? "Погрешно корисничко ime или лозинка.");
    }

    const data = await response.json();

    // Зачувај го токенот
    sessionStorage.setItem("authToken", data.token);

    // Зачувај ги корисничките податоци
    const userData = {
      name: data.fullName,
      email: data.email,
      username: data.username,
      role: data.role,
      // Frontend очекува "roles" листа за ProtectedRoute
      roles: [MapRoleToFrontend(data.role)],
      department: data.department,
    };

    setUser(userData);
    setIsAuthenticated(true);
    return userData;
  };

  const logout = () => {
    sessionStorage.removeItem("authToken");
    setUser(null);
    setIsAuthenticated(false);
  };

  const hasRole = (role) => user?.roles?.includes(role) ?? false;
  const hasAnyRole = (...roles) => roles.some((r) => hasRole(r));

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

// Мапирање на .NET улоги кон frontend улоги
function MapRoleToFrontend(role) {
  const map = {
    Administrator: "Inventory-Admin",
    Referent:      "Inventory-Staff",
    Commission:    "Inventory-Commission",
    Manager:       "Inventory-Manager",
    Employee:      "Inventory-Employee",
  };
  return map[role] ?? "Inventory-Employee";
}