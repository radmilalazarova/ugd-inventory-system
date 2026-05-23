// src/components/ProtectedRoute.jsx
// Сега прима isAuthenticated, user, roles директно од App.jsx
// Наместо useAuth() — така Navbar и сите компоненти се ажурираат веднаш

import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, roles, isAuthenticated, user }) {

  // Ако не е логиран — врати на login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Провери улоги ако се побарани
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