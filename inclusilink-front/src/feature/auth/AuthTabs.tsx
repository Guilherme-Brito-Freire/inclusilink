import { BuildingIcon, UserIcon } from "../../components/ui/Icons";
import type { AccountRole, Page } from "../../types";

export const AuthTabs = ({
  active,
  go,
}: {
  active: AccountRole;
  go: (p: Page) => void;
}) => (
  <div className="grid grid-cols-2 gap-1 rounded-xl bg-brand-sky p-1 mb-6" role="tablist">
    {(
      [
        ["candidato", "Sou candidato", <UserIcon key="u" />, "cadastro"],
        ["empresa", "Sou empresa", <BuildingIcon key="b" />, "cadastro-empresa"],
      ] as const
    ).map(([key, label, icon, page]) => (
      <button
        key={key}
        role="tab"
        aria-selected={active === key}
        type="button"
        onClick={() => go(page)}
        className={`h-10 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
          active === key
            ? "bg-white border border-brand-teal text-brand-teal"
            : "text-muted hover:text-brand-blue"
        }`}
      >
        {icon} {label}
      </button>
    ))}
  </div>
);
