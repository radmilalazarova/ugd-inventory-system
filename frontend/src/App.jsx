// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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

function App() {
    return (
        <BrowserRouter>
            {}
            <Navbar />
            <Routes>
                {}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />

                {}
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Layout><HomePage /></Layout>
                        </ProtectedRoute>
                    }
                />

                {}
                <Route
                    path="/assets"
                    element={
                        <ProtectedRoute roles={["Inventory-Admin", "Inventory-Staff"]}>
                            <Layout><AssetsPage /></Layout>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/locations"
                    element={
                        <ProtectedRoute roles={["Inventory-Admin", "Inventory-Staff"]}>
                            <Layout><LocationsPage /></Layout>
                        </ProtectedRoute>
                    }
                />

                {/* Sistemski podesuvanja - strogo samo za Inventory-Admin */}
                <Route
                    path="/categories"
                    element={
                        <ProtectedRoute roles={["Inventory-Admin"]}>
                            <Layout><CategoriesPage /></Layout>
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/employees"
                    element={
                        <ProtectedRoute roles={["Inventory-Admin"]}>
                            <Layout><EmployeesPage /></Layout>
                        </ProtectedRoute>
                    }
                />

                {/* Popis - za Admin i clenovi na Popisna Komisija */}
                <Route
                    path="/census"
                    element={
                        <ProtectedRoute roles={["Inventory-Admin", "Inventory-Commission"]}>
                            <Layout><CensusPage /></Layout>
                        </ProtectedRoute>
                    }
                />

                {/* Дефинирање на патеката за извештаи со заштита и проверка на кориснички улоги */}
                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute roles={["Inventory-Admin", "Inventory-Manager", "Inventory-Staff"]}>
                            <Layout><ReportsPage /></Layout>
                        </ProtectedRoute>
                    }
                />

                {/* Catch-all: prenasocuvanje kon pocetna za nepostoiecki pateki */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;