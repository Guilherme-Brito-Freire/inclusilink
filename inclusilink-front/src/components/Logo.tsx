import logoImg from "../assets/logo.png";

export const Logo = ({ onClick, size = "md" }: { onClick?: () => void; size?: "md" | "lg" }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex flex-col items-start leading-none cursor-pointer"
    aria-label="InclusiLink - Página inicial"
  >
    <span className="flex items-center gap-2">
      <img
        src={logoImg}
        alt="Logo da InclusiLink, onde dois bonecos, um na cadeira de rodas e outro em pé, estão de mãos dadas, representando a inclusão e a diversidade."
        className={size === "lg" ? "w-12 h-10 object-contain" : "w-12 h-8 sm:w-16 sm:h-10 object-contain"}
        aria-hidden="true"
      />
      <span className={`font-extrabold tracking-tight ${size === "lg" ? "text-3xl" : "text-xl sm:text-2xl"}`}>
        <span className="text-brand-navy">Inclusi</span>
        <span className="text-brand-teal">Link</span>
      </span>
    </span>
    <span className="hidden sm:inline-block text-[10px] text-brand-blue font-medium ml-12 sm:ml-18">
      Conectando talentos, criando oportunidades
    </span>
  </button>
);
    