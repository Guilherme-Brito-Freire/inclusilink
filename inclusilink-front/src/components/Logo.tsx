export const Logo = ({ onClick, size = "md" }: { onClick?: () => void; size?: "md" | "lg" }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex flex-col items-start leading-none cursor-pointer"
    aria-label="InclusiLink - Página inicial"
  >
    <span className="flex items-center gap-2">
      <svg
        viewBox="0 0 48 40"
        className={size === "lg" ? "w-12 h-10" : "w-10 h-8"}
        aria-hidden="true"
      >
        <circle cx="15" cy="26" r="9" fill="none" stroke="#0d47a1" strokeWidth="4" />
        <circle cx="9" cy="8" r="3.5" fill="#0d47a1" />
        <path d="M9 13v8l7 3" stroke="#0d47a1" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="35" cy="5" r="3.5" fill="#14b8a6" />
        <path d="M28 14h14v22H28z" fill="#14b8a6" rx="6" />
      </svg>
      <span className={`font-extrabold tracking-tight ${size === "lg" ? "text-3xl" : "text-2xl"}`}>
        <span className="text-brand-navy">Inclusi</span>
        <span className="text-brand-teal">Link</span>
      </span>
    </span>
    <span className="text-[9px] text-brand-blue font-medium mt-0.5 ml-12">
      Conectando talentos, criando oportunidades
    </span>
  </button>
);
