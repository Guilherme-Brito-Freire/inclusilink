import { useContext } from "react";
import { AppStateContext } from "../context/appStateContextObject";

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within an AppStateProvider");
  }
  return ctx;
};
