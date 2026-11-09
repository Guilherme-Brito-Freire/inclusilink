import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { PAGE_PATHS } from "../config/routes";
import { InclusiSpinner } from "../components/feedback/InclusiSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, token } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface">
        <InclusiSpinner size="lg" label="Verificando autenticação..." showText />
      </div>
    );
  }

  if (!isAuthenticated && !token) {
    return <Navigate to={PAGE_PATHS.login} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
