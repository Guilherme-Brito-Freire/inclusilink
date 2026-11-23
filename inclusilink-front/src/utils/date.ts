/**
 * Utilitários para tratamento e exibição de datas com sincronização de fuso horário.
 *
 * Como o backend armazena e opera em UTC (descontando o fuso horário),
 * o frontend é responsável por interpretar essas datas como UTC e exibi-las
 * convertidas para o fuso horário local do usuário (navegador).
 */

/**
 * Retorna o identificador do fuso horário local do usuário (ex: 'America/Sao_Paulo').
 */
export const getUserTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

/**
 * Converte qualquer valor de data/hora vindo do backend em um objeto Date do JavaScript,
 * garantindo que strings ISO sem indicador explícito de fuso sejam tratadas como UTC.
 */
export const parseUtcDate = (value?: string | number | Date | null): Date => {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);

  const str = String(value).trim();
  if (!str) return new Date();

  // Caso seja apenas data pura no formato YYYY-MM-DD (ex: início e fim de vaga)
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  // Se for ISO datetime (ex: 2026-11-23T12:00:00) e não possuir indicador de fuso (Z ou +HH:mm/-HH:mm)
  // Como o backend salva em UTC (descontando o fuso), anexamos o 'Z' para o navegador interpretar como UTC
  const hasTimezone = /Z|[+-]\d{2}(:\d{2})?$/i.test(str);
  const normalized = hasTimezone ? str : `${str}Z`;

  const parsed = new Date(normalized);
  return isNaN(parsed.getTime()) ? new Date(str) : parsed;
};

/**
 * Formata a hora no fuso horário local do usuário (navegador) no formato HH:mm.
 */
export const formatTime = (value?: string | number | Date | null): string => {
  if (!value) return "";
  try {
    const date = parseUtcDate(value);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
};

/**
 * Formata a data no fuso horário local do usuário (navegador) no formato DD/MM/AAAA.
 */
export const formatDate = (value?: string | number | Date | null): string => {
  if (!value) return "";
  try {
    const date = parseUtcDate(value);
    return date.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "numeric" });
  } catch {
    return "";
  }
};

/**
 * Formata data e hora completos no fuso horário local do usuário (navegador).
 */
export const formatDateTime = (value?: string | number | Date | null): string => {
  if (!value) return "";
  try {
    const date = parseUtcDate(value);
    return date.toLocaleString([], {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

/**
 * Formata tempo relativo amigável no fuso horário do usuário (ex: "Agora", "há 5m", "há 2h", "há 3d").
 */
export const formatTimeAgo = (value?: string | number | Date | null): string => {
  if (!value) return "Recente";
  try {
    const date = parseUtcDate(value);
    const now = Date.now();
    const diffMs = now - date.getTime();

    // Se a data for ligeiramente no futuro ou menor que 1 minuto
    if (diffMs < 60 * 1000) {
      return "Agora";
    }

    const diffMinutes = Math.floor(diffMs / (60 * 1000));
    if (diffMinutes < 60) {
      return `há ${diffMinutes}m`;
    }

    const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
    if (diffHours < 24) {
      return `há ${diffHours}h`;
    }

    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    if (diffDays < 7) {
      return `há ${diffDays}d`;
    }

    return formatDate(date);
  } catch {
    return "Recente";
  }
};

/**
 * Formato legado para strings simples de data YYYY-MM-DD
 */
export const fmtDate = (iso: string): string => {
  if (!iso) return "—";
  if (iso.includes("T")) {
    return formatDate(iso);
  }
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
