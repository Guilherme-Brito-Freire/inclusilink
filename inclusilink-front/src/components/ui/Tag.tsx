import type { ReactNode } from "react";

export const Tag = ({ children, green }: { children: ReactNode; green?: boolean }) => (
  <span
    className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
      green ? "bg-emerald-100 text-emerald-800" : "bg-brand-sky text-brand-navy"
    }`}
  >
    {children}
  </span>
);
