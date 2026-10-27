import { useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Imagens:   */
/* ------------------------------------------------------------------ */
const IMG_TEAM = "/images/equipe-inclusiva.jpg"; // foto das duas mulheres no escritório
const IMG_HERO = "/images/hero.jpg"; // foto do hero da home
const IMG_COMPANY = "/images/empresa.jpg"; // foto da equipe (seção para empresas)
const IMG_AVATAR = "/images/ana-carolina.jpg"; // avatar do perfil

type Page = "home" | "login" | "cadastro" | "cadastro-empresa" | "perfil" | "vaga";

/* ------------------------------------------------------------------ */
/* Ícones (SVG inline)                                                 */
/* ------------------------------------------------------------------ */
type IconProps = { className?: string };

const Icon = ({ children, className = "w-4 h-4" }: { children: ReactNode; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const MailIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icon>
);
const EyeOffIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 3l18 18" />
    <path d="M10.6 6.1A9.9 9.9 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3.2 3.7M6.6 6.7C4.2 8.3 3 12 3 12s4 6 9 6a9 9 0 0 0 3.4-.7" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Icon>
);
const EyeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const ShieldIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);
const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
);
const UserIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
  </Icon>
);
const BuildingIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="3" width="14" height="18" rx="1" />
    <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
  </Icon>
);
const SearchIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);
const PinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);
const ArrowRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
const ArrowUpRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </Icon>
);
const BookmarkIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 3h12v18l-6-4-6 4V3Z" />
  </Icon>
);
const CheckCircle = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12 3 3 5-6" />
  </Icon>
);
const HeartHand = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
  </Icon>
);
const AccessIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="4.5" r="1.8" />
    <path d="M7 8.5h10M12 8.5V14M12 14l-3.5 6M12 14l3.5 6" />
  </Icon>
);
const UsersIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.8-3.5 3.3-5 6.5-5s5.7 1.5 6.5 5" />
    <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .5 3.2 2 3.5 5" />
  </Icon>
);
const PencilIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1Z" />
  </Icon>
);
const LogoutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
  </Icon>
);
const BellIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" />
    <path d="M10 21h4" />
  </Icon>
);
const ChevronRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icon>
);
const ChevronDown = (p: IconProps) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);
const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
  </Icon>
);
const EyeOutline = (p: IconProps) => <EyeIcon {...p} />;
const ChatIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 5h16v11H9l-5 4V5Z" />
  </Icon>
);
const InfoIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Icon>
);
const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);

const GoogleG = () => (
  <span className="text-base font-bold text-brand-blue leading-none" aria-hidden="true">
    G
  </span>
);

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */
const Logo = ({ onClick, size = "md" }: { onClick?: () => void; size?: "md" | "lg" }) => (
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

/* ------------------------------------------------------------------ */
/* Componentes de formulário                                           */
/* ------------------------------------------------------------------ */
const Field = ({
  label,
  required,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}) => (
  <div className="mb-4">
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink mb-1.5">
      {label}
      {required && <span className="text-brand-blue"> *</span>}
    </label>
    {children}
    {hint && <p className="text-xs text-muted mt-1.5">{hint}</p>}
  </div>
);

const inputBase =
  "w-full h-11 rounded-lg border border-line bg-white px-3.5 text-sm text-ink placeholder:text-muted/80 focus:border-brand-teal transition-colors";

const TextInput = ({
  id,
  type = "text",
  placeholder,
  icon,
  value,
  onChange,
}: {
  id: string;
  type?: string;
  placeholder?: string;
  icon?: ReactNode;
  value?: string;
  onChange?: (v: string) => void;
}) => (
  <div className="relative">
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      className={`${inputBase} ${icon ? "pr-10" : ""}`}
    />
    {icon && (
      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
        {icon}
      </span>
    )}
  </div>
);

const PasswordInput = ({ id, placeholder }: { id: string; placeholder: string }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        className={`${inputBase} pr-10`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-brand-blue cursor-pointer"
      >
        {show ? <EyeIcon /> : <EyeOffIcon />}
      </button>
    </div>
  );
};

const Select = ({ id, options }: { id: string; options: string[] }) => (
  <div className="relative">
    <select
      id={id}
      className={`${inputBase} appearance-none pr-10 cursor-pointer`}
      defaultValue={options[0]}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
      <ChevronDown />
    </span>
  </div>
);

const PrimaryButton = ({
  children,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) => (
  <button
    type={type}
    onClick={onClick}
    className="w-full h-11 rounded-lg bg-brand-teal hover:bg-brand-teal-dark text-white text-sm font-semibold transition-colors cursor-pointer"
  >
    {children}
  </button>
);

const GoogleButton = () => (
  <button
    type="button"
    className="w-full h-11 rounded-lg border border-line bg-white hover:bg-surface text-sm font-semibold text-ink flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
  >
    <GoogleG /> Continuar com o Google
  </button>
);

const Divider = ({ text }: { text: string }) => (
  <div className="flex items-center gap-3 my-4" role="separator">
    <span className="flex-1 h-px bg-line" />
    <span className="text-xs text-muted">{text}</span>
    <span className="flex-1 h-px bg-line" />
  </div>
);

const Checkbox = ({ id, children, defaultChecked }: { id: string; children: ReactNode; defaultChecked?: boolean }) => (
  <label htmlFor={id} className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
    <input
      id={id}
      type="checkbox"
      defaultChecked={defaultChecked}
      className="mt-0.5 w-4 h-4 rounded border-line accent-brand-blue cursor-pointer"
    />
    <span>{children}</span>
  </label>
);

const LinkBtn = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => (
  <button type="button" onClick={onClick} className="font-semibold text-brand-blue hover:underline cursor-pointer">
    {children}
  </button>
);

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
const SimpleFooter = ({ long }: { long?: boolean }) => (
  <footer className="border-t border-line bg-white">
    <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between text-xs text-muted">
      <span>
        © 2026 InclusiLink. {long ? "Todos os direitos reservados." : "Conectando talentos, criando oportunidades."}
      </span>
      <nav className="flex gap-6" aria-label="Links legais">
        <a href="#" className="hover:text-brand-blue">{long ? "Política de Privacidade" : "Privacidade"}</a>
        <a href="#" className="hover:text-brand-blue">Termos de uso</a>
        <a href="#" className="font-semibold text-brand-blue">Acessibilidade</a>
      </nav>
    </div>
  </footer>
);

/* ------------------------------------------------------------------ */
/* Layout de autenticação (login / cadastros)                          */
/* ------------------------------------------------------------------ */
const AuthLayout = ({
  go,
  panel,
  children,
}: {
  go: (p: Page) => void;
  panel: ReactNode;
  children: ReactNode;
}) => (
  <div className="min-h-screen flex flex-col bg-white">
    <header className="border-b border-line h-24 flex items-center justify-center">
      <Logo onClick={() => go("home")} size="lg" />
    </header>
    <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-12 grid md:grid-cols-2 gap-16 items-center">
      {panel}
      <div className="w-full max-w-md">{children}</div>
    </main>
    <SimpleFooter />
  </div>
);

const BluePanel = ({
  eyebrow,
  title,
  text,
  badge,
}: {
  eyebrow: string;
  title: ReactNode;
  text: string;
  badge?: boolean;
}) => (
  <div className="rounded-3xl overflow-hidden bg-brand-blue shadow-sm">
    <div className="p-9 text-white">
      <p className="text-[11px] font-bold tracking-wide text-emerald-300 uppercase">{eyebrow}</p>
      <h2 className="mt-5 text-4xl font-bold leading-tight">{title}</h2>
      <p className="mt-5 text-sm text-white/90 max-w-sm">{text}</p>
    </div>
    {badge && (
      <div className="bg-white px-4 py-3 flex items-center gap-3">
        <span className="text-brand-blue">
          <ShieldIcon className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">Mais acesso. Mais possibilidades.</p>
          <p className="text-[11px] text-muted">Vagas inclusivas, respeito e autonomia.</p>
        </div>
      </div>
    )}
    <img
      src={IMG_TEAM}
      alt="Duas profissionais conversando em um escritório inclusivo, uma delas usa cadeira de rodas"
      className="w-full h-80 object-cover bg-brand-sky"
    />
  </div>
);

/* ------------------------------------------------------------------ */
/* Tela: Login                                                         */
/* ------------------------------------------------------------------ */
const LoginPage = ({ go }: { go: (p: Page) => void }) => (
  <AuthLayout
    go={go}
    panel={
      <BluePanel
        badge
        eyebrow="Seu talento tem lugar aqui"
        title={
          <>
            Oportunidades reais
            <br />
            Talentos únicos
            <br />
            Como você
          </>
        }
        text="Encontre empresas que enxergam seu potencial e fazem da inclusão uma prática diária."
      />
    }
  >
    <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">Bem-vindo de volta</p>
    <h1 className="mt-3 text-4xl font-extrabold text-ink leading-tight">
      Seu próximo passo
      <br />
      começa aqui.
    </h1>
    <p className="mt-3 mb-7 text-sm text-muted">Entre na sua conta e conecte-se a novas oportunidades.</p>

    <form
      onSubmit={(e) => {
        e.preventDefault();
        go("perfil");
      }}
    >
      <Field label="E-mail" htmlFor="login-email">
        <TextInput id="login-email" type="email" placeholder="seunome@exemplo.com" icon={<MailIcon />} />
      </Field>
      <Field label="Senha" htmlFor="login-senha">
        <PasswordInput id="login-senha" placeholder="Digite sua senha" />
      </Field>
      <div className="flex items-center justify-between mb-5">
        <Checkbox id="lembrar">Lembrar de mim</Checkbox>
        <a href="#" className="text-xs font-semibold text-brand-blue hover:underline">
          Esqueci minha senha
        </a>
      </div>
      <PrimaryButton type="submit">Entrar na minha conta</PrimaryButton>
    </form>

    <Divider text="ou continue com" />
    <GoogleButton />

    <p className="mt-6 text-center text-sm text-muted">Ainda não tem uma conta?</p>
    <p className="mt-3 text-center text-sm">
      <LinkBtn onClick={() => go("cadastro")}>Cadastre-se gratuitamente</LinkBtn>
    </p>
    <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
      <LockIcon className="w-3.5 h-3.5" /> Seus dados estão seguros com a gente.
    </p>
  </AuthLayout>
);

/* ------------------------------------------------------------------ */
/* Tela: Cadastro (candidato / empresa)                                */
/* ------------------------------------------------------------------ */
const Tabs = ({ active, go }: { active: "candidato" | "empresa"; go: (p: Page) => void }) => (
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

const SignupPage = ({ go, role }: { go: (p: Page) => void; role: "candidato" | "empresa" }) => {
  const isCompany = role === "empresa";
  return (
    <AuthLayout
      go={go}
      panel={
        <BluePanel
          eyebrow={isCompany ? "Sua empresa pode abrir caminhos" : "Seu talento tem lugar aqui"}
          title={
            isCompany ? (
              <>
                O próximo capítulo
                <br />
                da sua empresa
                <br />
                começa com inclusão.
              </>
            ) : (
              <>
                O próximo capítulo
                <br />
                da sua carreira
                <br />
                começa com você.
              </>
            )
          }
          text={
            isCompany
              ? "Crie o perfil da sua empresa e encontre talentos que trazem novas perspectivas para a sua equipe."
              : "Crie seu perfil e encontre empresas que valorizam suas habilidades e respeitam sua história."
          }
        />
      }
    >
      <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">Um novo começo</p>
      <h1 className="mt-3 text-3xl font-extrabold text-ink">Vamos abrir caminhos?</h1>
      <p className="mt-2 mb-6 text-sm text-muted">
        {isCompany
          ? "Crie sua conta gratuita e encontre talentos para sua empresa."
          : "Crie sua conta gratuita. Seu talento é o que importa."}
      </p>

      <Tabs active={role} go={go} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(isCompany ? "vaga" : "perfil");
        }}
      >
        {isCompany ? (
          <>
            <Field label="Nome da empresa" htmlFor="empresa-nome">
              <TextInput id="empresa-nome" placeholder="Qual é o nome da sua empresa?" />
            </Field>
            <Field label="CNPJ" htmlFor="empresa-cnpj">
              <TextInput id="empresa-cnpj" placeholder="00.000.000/0000-00" />
            </Field>
            <Field label="E-mail corporativo" htmlFor="empresa-email">
              <TextInput id="empresa-email" type="email" placeholder="seunome@empresa.com.br" icon={<MailIcon />} />
            </Field>
          </>
        ) : (
          <>
            <Field label="Nome completo" htmlFor="cand-nome">
              <TextInput id="cand-nome" placeholder="Como você se chama?" />
            </Field>
            <Field label="E-mail" htmlFor="cand-email">
              <TextInput id="cand-email" type="email" placeholder="seunome@exemplo.com" icon={<MailIcon />} />
            </Field>
          </>
        )}
        <Field label="Crie uma senha" htmlFor="senha" hint="Use letras, números e pelo menos um símbolo.">
          <PasswordInput id="senha" placeholder="No mínimo 8 caracteres" />
        </Field>
        <Field label="Confirme sua senha" htmlFor="senha2">
          <PasswordInput id="senha2" placeholder="Digite a senha novamente" />
        </Field>

        <div className="mb-5">
          <Checkbox id="termos">
            Li e concordo com os <strong className="text-brand-blue">Termos de uso</strong> e a{" "}
            <strong className="text-brand-blue">Política de Privacidade</strong> da InclusiLink.
          </Checkbox>
        </div>
        <PrimaryButton type="submit">
          {isCompany ? "Criar conta gratuita da empresa" : "Criar minha conta gratuita"}
        </PrimaryButton>
      </form>

      <Divider text="ou continue com" />
      <GoogleButton />

      <p className="mt-6 text-center text-sm text-muted">
        Já faz parte da InclusiLink? <LinkBtn onClick={() => go("login")}>Entre na sua conta</LinkBtn>
      </p>
    </AuthLayout>
  );
};

/* ------------------------------------------------------------------ */
/* Header principal (home / perfil / vaga)                             */
/* ------------------------------------------------------------------ */
const MainHeader = ({
  go,
  user,
}: {
  go: (p: Page) => void;
  user?: { initials: string; name: string; role: string };
}) => (
  <header className="bg-white border-b border-line">
    <div className="mx-auto max-w-6xl px-6 h-20 flex items-center justify-between">
      <Logo onClick={() => go("home")} />
      <nav className="flex items-center gap-7 text-sm" aria-label="Principal">
        <a href="#vagas" className="font-semibold text-brand-blue">Encontrar vagas</a>
        <a href="#como-funciona" className="text-ink hover:text-brand-blue">Como funciona</a>
        <a href="#empresas" className="text-ink hover:text-brand-blue">Para empresas</a>
        <span className="h-8 w-px bg-line" />
        {user ? (
          <button type="button" className="flex items-center gap-3 cursor-pointer">
            <span className="w-10 h-10 rounded-full bg-brand-sky text-brand-blue text-xs font-bold flex items-center justify-center">
              {user.initials}
            </span>
            <span className="text-left leading-tight">
              <span className="block text-sm font-bold text-brand-navy">{user.name}</span>
              <span className="block text-xs text-muted">{user.role}</span>
            </span>
            <ChevronDown className="w-4 h-4 text-brand-blue" />
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => go("login")}
              className="font-semibold text-brand-navy hover:text-brand-blue cursor-pointer"
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => go("cadastro")}
              className="h-10 px-5 rounded-lg bg-brand-blue hover:bg-brand-navy text-white font-semibold transition-colors cursor-pointer"
            >
              Cadastre-se grátis
            </button>
          </>
        )}
      </nav>
    </div>
  </header>
);

/* ------------------------------------------------------------------ */
/* Tela: Home                                                          */
/* ------------------------------------------------------------------ */
const jobs = [
  { co: "au", company: "Aurora Tecnologia", time: "Há 2 horas", title: "Analista de suporte júnior", place: "Todo o Brasil", mode: "Remoto", salary: "R$ 2.800 – R$ 3.500", note: "Seleção com recursos de acessibilidade" },
  { co: "vs", company: "Viva Saúde", time: "Há 4 horas", title: "Assistente administrativo", place: "São Paulo, SP", mode: "Híbrido", salary: "R$ 2.200 – R$ 2.800", note: "Ambiente com acessibilidade física" },
  { co: "co", company: "Conecta Serviços", time: "Há 5 horas", title: "Pessoa atendente de SAC", place: "Belo Horizonte, MG", mode: "Presencial", salary: "R$ 1.900 – R$ 2.400", note: "Adaptações conforme sua necessidade" },
  { co: "au", company: "Aurora Tecnologia", time: "Há 1 dia", title: "Desenvolvedor(a) front-end", place: "Todo o Brasil", mode: "Remoto", salary: "R$ 4.500 – R$ 6.000", note: "Tecnologias assistivas disponíveis" },
  { co: "ho", company: "Horizonte Logística", time: "Há 1 dia", title: "Assistente de logística", place: "Curitiba, PR", mode: "Presencial", salary: "R$ 2.300 – R$ 3.000", note: "Espaço e estações de trabalho adaptados" },
  { co: "vs", company: "Viva Saúde", time: "Há 2 dias", title: "Analista de recursos humanos", place: "Rio de Janeiro, RJ", mode: "Híbrido", salary: "R$ 3.200 – R$ 4.000", note: "Processo seletivo acessível" },
];

const filters = ["Todas as vagas", "Remotas", "Híbridas", "Presenciais", "Primeiro emprego"];
const filterMap: Record<string, string | null> = {
  "Todas as vagas": null,
  Remotas: "Remoto",
  Híbridas: "Híbrido",
  Presenciais: "Presencial",
  "Primeiro emprego": "__none__",
};

const Tag = ({ children, green }: { children: ReactNode; green?: boolean }) => (
  <span
    className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
      green ? "bg-emerald-100 text-emerald-800" : "bg-brand-sky text-brand-navy"
    }`}
  >
    {children}
  </span>
);

const JobCard = ({ j }: { j: (typeof jobs)[number] }) => (
  <article className="rounded-xl border border-line bg-white p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
    <div className="flex items-center gap-3">
      <span className="w-9 h-9 rounded-lg bg-brand-sky text-brand-blue text-sm font-bold flex items-center justify-center">
        {j.co}
      </span>
      <div className="leading-tight flex-1">
        <p className="text-sm font-semibold text-ink">{j.company}</p>
        <p className="text-xs text-muted">{j.time}</p>
      </div>
      <button type="button" aria-label="Salvar vaga" className="text-muted hover:text-brand-blue cursor-pointer">
        <BookmarkIcon />
      </button>
    </div>
    <h3 className="text-lg font-bold text-brand-navy">{j.title}</h3>
    <p className="flex items-center gap-1.5 text-sm text-muted">
      <PinIcon className="w-3.5 h-3.5" /> {j.place}
    </p>
    <div className="flex flex-wrap gap-1.5">
      <Tag green>Exclusiva para PcD</Tag>
      <Tag>{j.mode}</Tag>
      <Tag>CLT</Tag>
    </div>
    <p className="text-sm font-semibold text-ink">{j.salary}</p>
    <p className="flex items-center gap-1.5 text-xs text-emerald-700">
      <AccessIcon className="w-3.5 h-3.5" /> {j.note}
    </p>
    <a
      href="#"
      className="mt-1 pt-3 border-t border-line flex items-center justify-between text-sm font-semibold text-brand-blue"
    >
      Conhecer a vaga <ArrowUpRight />
    </a>
  </article>
);

const HomePage = ({ go }: { go: (p: Page) => void }) => {
  const [filter, setFilter] = useState("Todas as vagas");
  const rule = filterMap[filter];
  const list = rule === null ? jobs : jobs.filter((j) => j.mode === rule);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <MainHeader go={go} />

      {/* Hero */}
      <section className="bg-brand-sky" id="como-funciona">
        <div className="mx-auto max-w-6xl px-6 pt-14 pb-10 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-brand-teal uppercase">
              <span className="w-6 h-0.5 bg-brand-teal" /> Carreiras sem barreiras
            </p>
            <h1 className="mt-5 text-5xl font-extrabold text-brand-navy leading-[1.1]">
              Seu talento merece
              <br />
              um mundo de
              <br />
              <span className="text-brand-blue">oportunidades.</span>
            </h1>
            <p className="mt-5 text-muted max-w-md">
              Conectamos pessoas com deficiência a empresas que valorizam a diversidade. Encontre seu próximo
              passo aqui.
            </p>
            <div className="mt-5 flex gap-6 text-xs text-ink">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-teal" /> Cadastro gratuito
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-brand-teal" /> Empresas comprometidas
              </span>
            </div>
          </div>
          <div className="relative">
            <img
              src={IMG_HERO}
              alt="Pessoa com deficiência em reunião de trabalho com colega"
              className="w-full h-72 object-cover rounded-3xl bg-white"
            />
            <div className="absolute -bottom-4 right-4 bg-white rounded-xl shadow-md px-4 py-3 flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-brand-mint text-brand-teal flex items-center justify-center">
                <HeartHand />
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold text-ink">Inclusão de verdade.</p>
                <p className="text-[11px] text-muted">Do primeiro contato ao próximo capítulo.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Busca */}
        <div className="mx-auto max-w-6xl px-6 pb-10">
          <form
            className="bg-white rounded-2xl p-6 shadow-sm"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("vagas")?.scrollIntoView();
            }}
          >
            <p className="text-sm font-bold text-ink mb-3">Qual oportunidade combina com você?</p>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-[1.4]">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                  <SearchIcon />
                </span>
                <input
                  aria-label="Cargo, palavra-chave ou empresa"
                  placeholder="Cargo, palavra-chave ou empresa"
                  className={`${inputBase} pl-10`}
                />
              </div>
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                  <PinIcon />
                </span>
                <input
                  aria-label="Cidade, estado ou remoto"
                  placeholder="Cidade, estado ou remoto"
                  className={`${inputBase} pl-10`}
                />
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Buscar vagas <ArrowRight />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>Em alta:</span>
              {["Administrativo", "Tecnologia", "Atendimento", "Trabalho remoto"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className="px-3 py-1 rounded-full border border-line bg-brand-sky/60 text-brand-blue font-medium hover:bg-brand-sky cursor-pointer"
                >
                  {t}
                </button>
              ))}
            </div>
          </form>
        </div>
      </section>

      {/* Faixa de valores */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-sm">
          <p className="text-xs text-muted leading-tight">
            Diferentes talentos.
            <br />
            Um compromisso em comum.
          </p>
          {[
            [<UsersIcon key="1" className="w-5 h-5" />, "Mais diversidade"],
            [<AccessIcon key="2" className="w-5 h-5" />, "Mais acessibilidade"],
            [<HeartHand key="3" className="w-5 h-5" />, "Mais pertencimento"],
          ].map(([icon, label]) => (
            <span key={label as string} className="flex items-center gap-2 font-semibold text-brand-blue">
              {icon} {label}
            </span>
          ))}
        </div>
      </section>

      {/* Vagas */}
      <section id="vagas" className="bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">
                Encontre seu próximo passo
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-brand-navy">Oportunidades para o seu talento.</h2>
              <p className="mt-2 text-sm text-muted">
                Explore vagas em empresas que querem construir um futuro mais inclusivo.
              </p>
            </div>
            <a href="#" className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-brand-blue">
              Ver todas as vagas <ArrowRight />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filtro de vagas">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-9 px-4 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  filter === f
                    ? "bg-brand-blue border-brand-blue text-white"
                    : "bg-white border-line text-ink hover:border-brand-blue"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((j, i) => (
              <JobCard key={i} j={j} />
            ))}
          </div>
          {list.length === 0 && (
            <p className="mt-6 text-sm text-muted">Nenhuma vaga encontrada neste filtro por enquanto.</p>
          )}

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-brand-navy flex items-center gap-2 hover:border-brand-blue cursor-pointer"
            >
              Explorar todas as oportunidades <ArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* Para empresas */}
      <section id="empresas" className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-wide text-brand-blue uppercase">Simples, do seu jeito</p>
              <h2 className="mt-2 text-3xl font-extrabold text-brand-navy">Uma conexão pode mudar tudo.</h2>
            </div>
            <p className="text-sm text-muted max-w-xs">
              Da descoberta à candidatura, você tem autonomia para construir sua jornada.
            </p>
          </div>

          <div className="mt-8 rounded-3xl overflow-hidden bg-brand-navy grid md:grid-cols-2">
            <div className="p-10 text-white flex flex-col justify-center">
              <p className="text-[11px] font-bold tracking-wide text-emerald-300 uppercase">
                Para empresas que fazem a diferença
              </p>
              <h3 className="mt-4 text-3xl font-bold leading-tight">
                Mais diversidade na sua equipe.
                <br />
                Mais possibilidades no seu negócio.
              </h3>
              <p className="mt-4 text-sm text-white/85">
                Conecte sua empresa a profissionais com deficiência e transforme seu compromisso com a inclusão em
                oportunidades reais.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => go("cadastro-empresa")}
                  className="h-11 px-5 rounded-lg bg-white text-brand-navy text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  Quero divulgar uma vaga <ArrowRight />
                </button>
                <a href="#" className="text-sm font-semibold text-white hover:underline">
                  Conheça a plataforma
                </a>
              </div>
            </div>
            <img
              src={IMG_COMPANY}
              alt="Equipe diversa reunida em um escritório"
              className="w-full h-full min-h-64 object-cover bg-brand-blue/40"
            />
          </div>
        </div>
      </section>

      {/* Faixa de feedback */}
      <section className="bg-brand-mint">
        <div className="mx-auto max-w-6xl px-6 py-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AccessIcon className="w-6 h-6 text-emerald-700" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-emerald-800">A inclusão também está na experiência.</p>
              <p className="text-xs text-emerald-700">
                Precisou de algum recurso ou encontrou uma barreira? Queremos ouvir você.
              </p>
            </div>
          </div>
          <a href="#" className="flex items-center gap-1.5 text-sm font-semibold text-brand-blue">
            Fale com nossa equipe <ArrowRight />
          </a>
        </div>
      </section>

      {/* Footer completo */}
      <footer className="bg-white border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-12 grid gap-10 md:grid-cols-4">
          <div>
            <Logo onClick={() => go("home")} />
            <p className="mt-4 text-xs text-muted max-w-[16rem]">
              Um encontro entre o seu potencial e um mercado de trabalho com mais inclusão.
            </p>
          </div>
          {[
            ["Para candidatos", ["Encontrar vagas", "Criar meu perfil", "Acessar minha conta"]],
            ["Para empresas", ["Divulgar uma vaga", "Recrutamento inclusivo", "Cadastrar empresa"]],
            ["InclusiLink", ["Sobre nós", "Central de ajuda", "Fale com a gente"]],
          ].map(([title, items]) => (
            <div key={title as string}>
              <p className="text-sm font-bold text-brand-navy mb-3">{title as string}</p>
              <ul className="space-y-2 text-xs text-muted">
                {(items as string[]).map((i) => (
                  <li key={i}>
                    <a href="#" className="hover:text-brand-blue">{i}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <SimpleFooter long />
      </footer>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Breadcrumb + banner de página                                       */
/* ------------------------------------------------------------------ */
const PageBanner = ({
  crumbs,
  title,
  subtitle,
}: {
  crumbs: string[];
  title: string;
  subtitle: string;
}) => (
  <section className="bg-brand-sky">
    <div className="mx-auto max-w-6xl px-6 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        {crumbs.map((c, i) => (
          <span key={c} className="flex items-center gap-2">
            {i > 0 && <ChevronRight className="w-3 h-3" />}
            <span className={i === crumbs.length - 1 ? "font-bold text-brand-blue" : ""}>{c}</span>
          </span>
        ))}
      </nav>
      <h1 className="mt-5 text-4xl font-extrabold text-brand-navy">{title}</h1>
      <p className="mt-2 text-sm text-muted">{subtitle}</p>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Tela: Perfil                                                        */
/* ------------------------------------------------------------------ */
const ProfilePage = ({ go }: { go: (p: Page) => void }) => {
  const settings = [
    { icon: <ShieldIcon className="w-5 h-5" />, title: "Segurança e privacidade", text: "Altere sua senha e controle a visibilidade dos seus dados." },
    { icon: <BellIcon className="w-5 h-5" />, title: "Notificações", text: "Escolha como receber novidades e alertas de vagas." },
    { icon: <AccessIcon className="w-5 h-5" />, title: "Preferências de acessibilidade", text: "Ajuste os recursos da plataforma às suas necessidades." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "AC", name: "Ana Carolina", role: "Minha conta" }} />
      <PageBanner
        crumbs={["Início", "Minha conta", "Perfil"]}
        title="Perfil"
        subtitle="Seu espaço para cuidar da sua conta e dar o próximo passo na sua carreira."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8 grid lg:grid-cols-[272px_1fr] gap-6 items-start">
        {/* Coluna esquerda */}
        <aside className="space-y-5">
          <div className="rounded-2xl bg-white border border-line overflow-hidden text-center pb-6">
            <div className="h-16 bg-brand-blue" />
            <img
              src={IMG_AVATAR}
              alt="Foto de Ana Carolina Silva"
              className="w-20 h-20 -mt-10 mx-auto rounded-full border-4 border-white object-cover bg-brand-sky"
            />
            <h2 className="mt-3 text-xl font-bold text-brand-navy">Ana Carolina Silva</h2>
            <p className="text-sm text-muted">Assistente administrativa</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-muted">
              <PinIcon className="w-3.5 h-3.5" /> São Paulo, SP
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-brand-mint rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" /> Em busca de oportunidades
            </span>
            <div className="px-5 mt-5">
              <button
                type="button"
                className="w-full h-11 rounded-lg bg-brand-blue hover:bg-brand-navy text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <PencilIcon /> Editar perfil
              </button>
              <button
                type="button"
                onClick={() => go("login")}
                className="mt-4 text-sm font-semibold text-brand-blue flex items-center justify-center gap-2 w-full cursor-pointer"
              >
                <LogoutIcon /> Sair
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-brand-mint p-5">
            <HeartHand className="w-6 h-6 text-brand-teal" />
            <p className="mt-3 text-base font-bold text-brand-teal">Conte com a gente.</p>
            <p className="mt-2 text-sm text-emerald-800">Precisa de apoio ou encontrou alguma barreira na plataforma?</p>
            <a href="#" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-teal">
              Fale com nossa equipe <ArrowRight />
            </a>
          </div>
        </aside>

        {/* Coluna direita */}
        <div className="space-y-5">
          <section className="rounded-2xl bg-white border border-line p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-brand-navy">Suas informações</h2>
              <span className="flex items-center gap-1.5 text-xs text-brand-teal">
                <CheckCircle className="w-4 h-4" /> E-mail verificado
              </span>
            </div>
            <dl className="mt-5 grid sm:grid-cols-2 gap-y-5 gap-x-10 text-sm">
              {[
                ["Nome completo", "Ana Carolina Silva"],
                ["E-mail", "ana.carolina@email.com"],
                ["Telefone", "(11) 98765-4321"],
                ["Localização", "São Paulo, SP"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-center gap-1.5 text-xs text-muted">
              <LockIcon className="w-3.5 h-3.5" /> Seus dados são protegidos e tratados com respeito à sua privacidade.
            </p>
          </section>

          <section className="rounded-2xl bg-white border border-line p-7">
            <h2 className="text-xl font-bold text-brand-navy">Gerencie sua conta</h2>
            <p className="mt-1 text-sm text-muted">Suas preferências, sua segurança e sua experiência em um só lugar.</p>
            <ul className="mt-4 divide-y divide-line">
              {settings.map((s) => (
                <li key={s.title}>
                  <button type="button" className="w-full py-4 flex items-center gap-4 text-left cursor-pointer">
                    <span className="w-10 h-10 rounded-lg bg-brand-sky text-brand-blue flex items-center justify-center">
                      {s.icon}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-brand-navy">{s.title}</span>
                      <span className="block text-xs text-muted">{s.text}</span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-brand-sky p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-base font-bold text-brand-navy">Seu próximo capítulo começa aqui.</p>
              <p className="text-sm text-muted">Encontre empresas que valorizam o seu talento.</p>
            </div>
            <button
              type="button"
              onClick={() => go("home")}
              className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-brand-navy hover:border-brand-blue cursor-pointer"
            >
              Encontrar vagas
            </button>
          </section>
        </div>
      </main>
      <SimpleFooter />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Tela: Cadastrar vaga                                                */
/* ------------------------------------------------------------------ */
const SectionHeader = ({ icon, title, text }: { icon: ReactNode; title: string; text: string }) => (
  <div className="flex items-center gap-3 mb-5">
    <span className="w-9 h-9 rounded-lg bg-brand-sky text-brand-blue flex items-center justify-center">{icon}</span>
    <div className="leading-tight">
      <h3 className="text-base font-bold text-brand-navy">{title}</h3>
      <p className="text-xs text-muted">{text}</p>
    </div>
  </div>
);

const fmtDate = (iso: string) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

const JobFormPage = ({ go }: { go: (p: Page) => void }) => {
  const [company, setCompany] = useState("Viva Conecta");
  const [title, setTitle] = useState("Assistente administrativo(a)");
  const [type, setType] = useState("Efetivo (CLT)");
  const [mode, setMode] = useState("Híbrido");
  const [place, setPlace] = useState("São Paulo, SP");
  const [disability, setDisability] = useState("Todas as deficiências");
  const [start, setStart] = useState("2026-10-28");
  const [end, setEnd] = useState("2026-11-28");
  const [confirmed, setConfirmed] = useState(true);

  const selectCls = `${inputBase} appearance-none pr-10 cursor-pointer`;

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <MainHeader go={go} user={{ initials: "VC", name: "Viva Conecta", role: "Conta empresa" }} />
      <PageBanner
        crumbs={["Início", "Área da empresa", "Cadastrar vaga"]}
        title="Cadastrar vaga"
        subtitle="Conecte sua empresa a novos talentos. Uma oportunidade pode transformar muitas histórias."
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-8">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid lg:grid-cols-[1fr_300px] gap-6 items-start"
        >
          <div>
            <div className="rounded-2xl bg-white border border-line p-7">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-brand-navy">Informações da vaga</h2>
                <span className="text-xs text-muted">* Campos obrigatórios</span>
              </div>

              <Field label="Nome da empresa" required htmlFor="v-empresa">
                <TextInput id="v-empresa" value={company} onChange={setCompany} icon={<BuildingIcon />} />
              </Field>
              <Field label="Título da vaga" required htmlFor="v-titulo">
                <TextInput id="v-titulo" value={title} onChange={setTitle} />
              </Field>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Tipo de vaga" required htmlFor="v-tipo">
                  <div className="relative">
                    <select id="v-tipo" value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>
                      {["Efetivo (CLT)", "Estágio", "Temporário", "Aprendiz", "PJ"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                      <ChevronDown />
                    </span>
                  </div>
                </Field>
                <Field label="Modalidade de trabalho" required htmlFor="v-modo">
                  <div className="relative">
                    <select id="v-modo" value={mode} onChange={(e) => setMode(e.target.value)} className={selectCls}>
                      {["Presencial", "Híbrido", "Remoto"].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                      <ChevronDown />
                    </span>
                  </div>
                </Field>
              </div>

              <Field
                label="Local"
                required
                htmlFor="v-local"
                hint='Informe a cidade e o estado. Para vagas remotas, escreva "Remoto".'
              >
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                    <PinIcon />
                  </span>
                  <input
                    id="v-local"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className={`${inputBase} pl-10`}
                  />
                </div>
              </Field>

              <hr className="my-6 border-line" />

              <SectionHeader
                icon={<AccessIcon className="w-5 h-5" />}
                title="Inclusão e acessibilidade"
                text="Ajude as pessoas candidatas a conhecer a oportunidade."
              />
              <Field
                label="Tipo de deficiência"
                required
                htmlFor="v-def"
                hint="Selecione um ou mais tipos. Priorize as habilidades e os requisitos da função."
              >
                <div className="relative">
                  <select
                    id="v-def"
                    value={disability}
                    onChange={(e) => setDisability(e.target.value)}
                    className={selectCls}
                  >
                    {["Todas as deficiências", "Física", "Visual", "Auditiva", "Intelectual", "Múltipla"].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none">
                    <ChevronDown />
                  </span>
                </div>
              </Field>

              <Field
                label="Descrição da vaga (opcional)"
                htmlFor="v-desc"
                hint="Inclua atividades, requisitos e recursos de acessibilidade disponíveis."
              >
                <textarea
                  id="v-desc"
                  rows={4}
                  defaultValue={
                    "Buscamos uma pessoa para apoiar as rotinas administrativas, organizar documentos e acompanhar planilhas. Nosso escritório possui acesso sem degraus e oferecemos adaptações no processo seletivo."
                  }
                  className="w-full rounded-lg border border-line bg-white p-3.5 text-sm text-ink focus:border-brand-teal resize-y"
                />
              </Field>

              <hr className="my-6 border-line" />

              <SectionHeader
                icon={<CalendarIcon className="w-5 h-5" />}
                title="Período de publicação"
                text="Defina quando a vaga ficará disponível para candidaturas."
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Data de início" required htmlFor="v-ini">
                  <input
                    id="v-ini"
                    type="date"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className={inputBase}
                  />
                </Field>
                <Field label="Data de expiração" required htmlFor="v-fim">
                  <input
                    id="v-fim"
                    type="date"
                    value={end}
                    min={start}
                    onChange={(e) => setEnd(e.target.value)}
                    className={inputBase}
                  />
                </Field>
              </div>
              <div className="rounded-lg bg-brand-sky text-brand-blue text-xs px-4 py-3 flex items-center gap-2">
                <InfoIcon className="w-4 h-4" /> Após a data de expiração, a vaga deixará de receber novas candidaturas.
              </div>
            </div>

            <label className="mt-5 flex items-start gap-3 text-xs text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-brand-blue cursor-pointer"
              />
              Confirmo que as informações estão corretas e que a empresa se compromete com um processo seletivo
              inclusivo e sem discriminação.
            </label>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => go("home")}
                className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:border-brand-blue cursor-pointer"
              >
                Cancelar
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="h-11 px-6 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:border-brand-blue cursor-pointer"
                >
                  Salvar rascunho
                </button>
                <button
                  type="submit"
                  disabled={!confirmed}
                  className="h-11 px-6 rounded-lg bg-brand-blue hover:bg-brand-navy disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Publicar vaga
                </button>
              </div>
            </div>
          </div>

          {/* Coluna lateral */}
          <aside className="space-y-5 lg:sticky lg:top-6">
            <div className="rounded-2xl bg-white border border-line overflow-hidden">
              <div className="bg-brand-sky px-5 py-3 flex items-center gap-2 text-sm font-bold text-brand-blue">
                <EyeOutline /> Prévia da vaga
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-lg bg-brand-mint text-emerald-700 text-sm font-bold flex items-center justify-center">
                    {company
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "—"}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-bold text-ink">{company || "Nome da empresa"}</p>
                    <p className="text-xs text-muted">Serviços e tecnologia</p>
                  </div>
                </div>
                <h3 className="mt-4 text-lg font-bold text-brand-navy">{title || "Título da vaga"}</h3>
                <div className="mt-3 flex gap-1.5">
                  <Tag>{type}</Tag>
                  <Tag>{mode}</Tag>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-muted">
                  <li className="flex items-center gap-2"><PinIcon className="w-3.5 h-3.5" /> {place || "—"}</li>
                  <li className="flex items-center gap-2"><AccessIcon className="w-3.5 h-3.5" /> {disability}</li>
                  <li className="flex items-center gap-2"><CalendarIcon className="w-3.5 h-3.5" /> Inscrições até {fmtDate(end)}</li>
                </ul>
                <p className="mt-4 pt-3 border-t border-line flex items-center gap-2 text-xs text-muted">
                  <ClockIcon className="w-3.5 h-3.5" /> Ainda não publicada
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-brand-mint p-5">
              <HeartHand className="w-6 h-6 text-brand-teal" />
              <p className="mt-2 text-base font-bold text-brand-teal">Uma boa vaga abre portas.</p>
              <ul className="mt-3 space-y-3 text-xs text-emerald-800">
                {[
                  "Descreva as atividades com clareza e linguagem inclusiva.",
                  "Destaque os recursos de acessibilidade da empresa.",
                  "Peça apenas os requisitos essenciais para a função.",
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0 text-brand-teal" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2 text-xs text-muted px-1">
              <ChatIcon className="w-4 h-4 mt-0.5" />
              <div>
                <p>Precisa de ajuda para cadastrar sua vaga?</p>
                <a href="#" className="font-semibold text-brand-blue">Fale com nossa equipe →</a>
              </div>
            </div>
          </aside>
        </form>
      </main>
      <SimpleFooter />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* App (navegação simples por estado)                                  */
/* ------------------------------------------------------------------ */
export default function App() {
  const [page, setPage] = useState<Page>("home");

  const go = (p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0 });
  };

  switch (page) {
    case "login":
      return <LoginPage go={go} />;
    case "cadastro":
      return <SignupPage go={go} role="candidato" />;
    case "cadastro-empresa":
      return <SignupPage go={go} role="empresa" />;
    case "perfil":
      return <ProfilePage go={go} />;
    case "vaga":
      return <JobFormPage go={go} />;
    default:
      return <HomePage go={go} />;
  }
}