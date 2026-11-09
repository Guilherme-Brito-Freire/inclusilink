import { useEffect } from "react";
import { BrowserRouter, useNavigate } from "react-router-dom";
import { AppStateProvider } from "./context/AppStateContext";
import { NavigationProvider } from "./context/NavigationContext";
import { AuthProvider } from "./context/AuthContext";
import { AppRoutes } from "./routes/AppRoutes";
import { HttpClient } from "./services/http/HttpClient";
import { PAGE_PATHS } from "./config/routes";

function AuthExpirationWatcher() {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = HttpClient.getInstance().onTokenExpired(() => {
      navigate(PAGE_PATHS.login, { replace: true });
    });
    return () => unsubscribe();
  }, [navigate]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <NavigationProvider>
        <AuthProvider>
          <AppStateProvider>
            <AuthExpirationWatcher />
            <AppRoutes />
          </AppStateProvider>
        </AuthProvider>
      </NavigationProvider>
    </BrowserRouter>
  );
}
