import { useState, type ReactNode } from "react";
import { inputBase } from "../../styles/formStyles";
import { ChevronDown, EyeIcon, EyeOffIcon, GoogleG } from "./Icons";

export const Field = ({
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

export const TextInput = ({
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

export const PasswordInput = ({
  id,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  placeholder: string;
  value?: string;
  onChange?: (v: string) => void;
}) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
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

export const Select = ({ id, options }: { id: string; options: string[] }) => (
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

export const PrimaryButton = ({
  children,
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`w-full h-11 rounded-lg bg-brand-teal hover:bg-brand-teal-dark text-white text-sm font-semibold transition-colors cursor-pointer ${
      disabled ? "opacity-60 cursor-not-allowed" : ""
    }`}
  >
    {children}
  </button>
);

export const GoogleButton = () => (
  <button
    type="button"
    className="w-full h-11 rounded-lg border border-line bg-white hover:bg-surface text-sm font-semibold text-ink flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
  >
    <GoogleG /> Continuar com o Google
  </button>
);

export const Divider = ({ text }: { text: string }) => (
  <div className="flex items-center gap-3 my-4" role="separator">
    <span className="flex-1 h-px bg-line" />
    <span className="text-xs text-muted">{text}</span>
    <span className="flex-1 h-px bg-line" />
  </div>
);

export const Checkbox = ({
  id,
  children,
  defaultChecked,
  checked,
  onChange,
}: {
  id: string;
  children: ReactNode;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => (
  <label htmlFor={id} className="flex items-start gap-2.5 text-xs text-muted cursor-pointer">
    <input
      id={id}
      type="checkbox"
      defaultChecked={defaultChecked}
      checked={checked}
      onChange={onChange}
      className="mt-0.5 w-4 h-4 rounded border-line accent-brand-blue cursor-pointer"
    />
    <span>{children}</span>
  </label>
);

export const LinkBtn = ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="font-semibold text-brand-blue hover:underline cursor-pointer"
  >
    {children}
  </button>
);
