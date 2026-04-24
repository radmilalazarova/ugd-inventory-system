// src/hooks/useAuth.js
// Овој hook го апстрахира loginот — 
// компонентите не знаат дали е mock или вистински Azure AD
// Кога ќе го замениме mock со вистински, само овој фајл се менува

import { useState, useEffect } from "react";
import { mockUser, isMockAuth } from "../config/mockAuth";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isMockAuth) {
      // Провери дали има зачуван mock корисник во sessionStorage
      const savedUser = sessionStorage.getItem("mockUser");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async () => {
    if (isMockAuth) {
      // Зачувај го mock корисникот во sessionStorage
      sessionStorage.setItem("mockUser", JSON.stringify(mockUser));
      setUser(mockUser);
      setIsAuthenticated(true);
    }
  };

  const logout = () => {
    if (isMockAuth) {
      sessionStorage.removeItem("mockUser");
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return { user, isAuthenticated, isLoading, login, logout };
}