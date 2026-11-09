import React from "react";

export interface InclusiSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  label?: string;
  className?: string;
  showText?: boolean;
}

export const InclusiSpinner: React.FC<InclusiSpinnerProps> = ({
  size = "md",
  label = "Carregando...",
  className = "",
  showText = false,
}) => {
  const sizeMap = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  const dimensionMap = {
    sm: 20,
    md: 32,
    lg: 48,
    xl: 64,
  };

  const dim = dimensionMap[size];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex flex-col items-center justify-center gap-2.5 ${className}`}
    >
      <svg
        viewBox="0 0 50 50"
        width={dim}
        height={dim}
        className={`${sizeMap[size]} animate-spin`}
        aria-hidden="true"
      >
        <defs>
          {/* Gradiente da marca InclusiLink (Brand Navy -> Brand Blue -> Brand Teal) */}
          <linearGradient id="inclusiLinkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0b2a5b" />
            <stop offset="45%" stopColor="#0d47a1" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>

          {/* Gradiente secundário para o elo de conexão */}
          <linearGradient id="inclusiLinkAccent" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0d47a1" />
          </linearGradient>
        </defs>

        {/* Círculo base de trilha sutil */}
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="#d9e2ef"
          strokeWidth="3.5"
          opacity="0.4"
        />

        {/* Arco 1: Elo de apoio (Cadeirante / Acessibilidade) */}
        <path
          d="M 25 5 A 20 20 0 0 1 45 25"
          fill="none"
          stroke="url(#inclusiLinkGradient)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="31.4 31.4"
          strokeDashoffset="0"
        />

        {/* Arco 2: Elo de união e parceria (Mãos dadas / Oportunidade) */}
        <path
          d="M 25 45 A 20 20 0 0 1 5 25"
          fill="none"
          stroke="url(#inclusiLinkAccent)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="31.4 31.4"
          strokeDashoffset="10"
        />

        {/* Ponto focal de conexão central (representando o vínculo inclusivo) */}
        <circle cx="25" cy="5" r="2.8" fill="#14b8a6" />
        <circle cx="25" cy="45" r="2.8" fill="#0d47a1" />
      </svg>

      <span className="sr-only">{label}</span>

      {showText && (
        <span className="text-xs font-medium text-muted tracking-wide animate-pulse">
          {label}
        </span>
      )}
    </div>
  );
};
