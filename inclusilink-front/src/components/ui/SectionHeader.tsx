import type { ReactNode } from "react";

export const SectionHeader = ({
  icon,
  title,
  text,
}: {
  icon: ReactNode;
  title: string;
  text: string;
}) => (
  <div className="flex items-center gap-3 mb-5">
    <span className="w-9 h-9 rounded-lg bg-brand-sky text-brand-blue flex items-center justify-center">
      {icon}
    </span>
    <div className="leading-tight">
      <h3 className="text-base font-bold text-brand-navy">{title}</h3>
      <p className="text-xs text-muted">{text}</p>
    </div>
  </div>
);
