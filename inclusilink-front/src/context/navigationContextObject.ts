import { createContext } from "react";
import type { Page } from "../types";

export interface NavigationContextValue {
  page: Page;
  go: (p: Page) => void;
}

export const NavigationContext = createContext<NavigationContextValue | undefined>(undefined);
