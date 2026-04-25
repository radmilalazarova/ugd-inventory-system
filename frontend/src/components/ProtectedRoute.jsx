// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ children, roles }) {
    const { isAuthenticated, isLoading, user } = useAuth();

    // Pri sekusi vchituvanje na statusot od API ili Storage
    if (isLoading) {
        return (
            <div style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh"
            }}>
                Vchituvanje...
            </div>
        );
    }

    // Prefrli na login ako ne e najaven
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Proverka na ulogi samo ako se eksplicitno pobarani
    if (roles && roles.length > 0) {
        const userRoles = user?.roles ?? [];
        const hasAccess = roles.some((role) => userRoles.includes(role));

        if (!hasAccess) {
            return <Navigate to="/unauthorized" replace />;
        }
    }

    return children;
}

export default ProtectedRoute;