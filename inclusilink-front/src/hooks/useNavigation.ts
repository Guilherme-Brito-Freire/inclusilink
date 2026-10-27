import { useContext } from "react";
import { NavigationContext } from "../context/navigationContextObject";

export const useNavigation = () => {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return ctx;
};
