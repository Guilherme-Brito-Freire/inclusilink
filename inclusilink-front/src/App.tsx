import { BrowserRouter } from "react-router-dom";
import { AppStateProvider } from "./context/AppStateContext";
import { NavigationProvider } from "./context/NavigationContext";
import { AppRoutes } from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <NavigationProvider>
        <AppStateProvider>
          <AppRoutes />
        </AppStateProvider>
      </NavigationProvider>
    </BrowserRouter>
  );
}
