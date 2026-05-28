// src/App.jsx
// Auth state се чува овде и се проследува надолу
// Така Navbar и сите компоненти го гледаат веднаш по login

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import AssetsPage from "./pages/AssetsPage";
import LocationsPage from "./pages/LocationsPage";
import CategoriesPage from "./pages/CategoriesPage";
import EmployeesPage from "./pages/EmployeesPage";
import CensusPage from "./pages/CensusPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import ReportsPage from "./pages/ReportsPage";
import TransfersPage from "./pages/TransfersPage";
import { apiConfig } from "./config/authConfig";

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Провери токен при старт
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = sessionStorage.getItem("authToken");
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await fetch(`${apiConfig.baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setIsAuthenticated(true);
      } else {
        sessionStorage.removeItem("authToken");
      }
    } catch {
      sessionStorage.removeItem("authToken");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("authToken");
    setUser(null);
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#313539",
      }}>
        <div style={{ textAlign: "center", color: "white" }}>
          <img
            src="/ugdlogo.png"
            alt="УГД"
            style={{
              width: "64px",
              filter: "brightness(0) invert(1)",
              marginBottom: "16px",
            }}
          />
          <div>Вчитување...</div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Navbar
        user={user}
        isAuthenticated={isAuthenticated}
        onLogout={handleLogout}
      />
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to="/" replace />
              : <LoginPage onLoginSuccess={handleLoginSuccess} />
          }
        />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route path="/" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}>
            <Layout user={user}><HomePage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/assets" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin", "Inventory-Staff"]}>
            <Layout user={user}><AssetsPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/locations" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin", "Inventory-Staff"]}>
            <Layout user={user}><LocationsPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/categories" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin"]}>
            <Layout user={user}><CategoriesPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/employees" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin"]}>
            <Layout user={user}><EmployeesPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/census" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin", "Inventory-Commission"]}>
            <Layout user={user}><CensusPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin", "Inventory-Manager", "Inventory-Staff"]}>
            <Layout user={user}><ReportsPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/transfers" element={
          <ProtectedRoute isAuthenticated={isAuthenticated} user={user}
            roles={["Inventory-Admin", "Inventory-Staff"]}>
            <Layout user={user}><TransfersPage /></Layout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;