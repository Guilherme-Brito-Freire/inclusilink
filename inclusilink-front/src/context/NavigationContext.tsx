import { useCallback, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PAGE_PATHS, PATH_TO_PAGE } from "../config/routes";
import type { Page } from "../types";
import { NavigationContext } from "./navigationContextObject";

export const NavigationProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const page: Page = PATH_TO_PAGE[location.pathname] ?? "home";

  const go = useCallback(
    (p: Page) => {
      navigate(PAGE_PATHS[p]);
      window.scrollTo({ top: 0 });
    },
    [navigate],
  );

  return <NavigationContext.Provider value={{ page, go }}>{children}</NavigationContext.Provider>;
};
