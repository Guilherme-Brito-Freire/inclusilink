/**
 * Algoritmos e regras de validação estritas idênticas ao backend Spring Boot
 */

export function validateCpf(cpfRaw: string): boolean {
  if (!cpfRaw) return false;
  const cpf = cpfRaw.replace(/\D/g, "");

  if (cpf.length !== 11) return false;

  // Rejeita todos os dígitos iguais
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  let sm = 0;
  let peso = 10;
  for (let i = 0; i < 9; i++) {
    const num = parseInt(cpf.charAt(i), 10);
    sm += num * peso;
    peso -= 1;
  }

  let r = 11 - (sm % 11);
  const dig10 = r === 10 || r === 11 ? "0" : String(r);

  sm = 0;
  peso = 11;
  for (let i = 0; i < 10; i++) {
    const num = parseInt(cpf.charAt(i), 10);
    sm += num * peso;
    peso -= 1;
  }

  r = 11 - (sm % 11);
  const dig11 = r === 10 || r === 11 ? "0" : String(r);

  return dig10 === cpf.charAt(9) && dig11 === cpf.charAt(10);
}

function dvCnpj(base: string, weights: number[]): number {
  let s = 0;
  for (let i = 0; i < weights.length; i++) {
    s += (base.charCodeAt(i) - 48) * weights[i];
  }
  const r = s % 11;
  return r < 2 ? 0 : 11 - r;
}

export function validateCnpj(cnpjRaw: string): boolean {
  if (!cnpjRaw) return false;
  const cnpj = cnpjRaw.replace(/[./-]/g, "").toUpperCase();

  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) return false;
  if (/^(.)\1{13}$/.test(cnpj)) return false;

  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const d1 = dvCnpj(cnpj.substring(0, 12), w1);
  const d2 = dvCnpj(cnpj.substring(0, 12) + d1, w2);

  return d1 === cnpj.charCodeAt(12) - 48 && d2 === cnpj.charCodeAt(13) - 48;
}

export function validateEmail(email: string): boolean {
  if (!email || !email.trim()) return false;
  // RFC 5322 simplificado padrão HTML5 / Spring @Email
  const re = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,7}$/;
  return re.test(email.trim());
}

export function validatePassword(password: string): boolean {
  if (!password) return false;
  // Backend: @Size(min = 8, max = 30)
  if (password.length < 8 || password.length > 30) return false;
  // Exige letras e números
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
}
