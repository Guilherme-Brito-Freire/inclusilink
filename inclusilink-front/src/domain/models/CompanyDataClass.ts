import { ValidationError } from "../validation/ValidationError";
import { validateCnpj, validateEmail } from "../validation/rules";

export class CompanyDataClass {
  private _id?: number;
  private _name!: string;
  private _cnpj!: string;
  private _email!: string;

  constructor(data?: {
    id?: number;
    name: string;
    cnpj: string;
    email: string;
  }) {
    if (data) {
      if (data.id !== undefined) this.id = data.id;
      this.name = data.name;
      this.cnpj = data.cnpj;
      this.email = data.email;
    }
  }

  public get id(): number | undefined {
    return this._id;
  }

  public set id(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("id", "O ID da empresa deve ser um número positivo.", value);
    }
    this._id = value;
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("name", "O nome da empresa é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      throw new ValidationError("name", "O nome da empresa deve ter entre 2 e 100 caracteres.", value);
    }
    this._name = trimmed;
  }

  public get cnpj(): string {
    return this._cnpj;
  }

  public set cnpj(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("cnpj", "O CNPJ da empresa é obrigatório.", value);
    }
    if (!validateCnpj(value)) {
      throw new ValidationError("cnpj", "O CNPJ informado é inválido.", value);
    }
    this._cnpj = value.replace(/[./-]/g, "").toUpperCase();
  }

  public get email(): string {
    return this._email;
  }

  public set email(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("email", "O e-mail corporativo é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (!validateEmail(trimmed)) {
      throw new ValidationError("email", "Formato de e-mail corporativo inválido.", value);
    }
    this._email = trimmed;
  }

  public toJSON() {
    return {
      id: this._id,
      name: this._name,
      cnpj: this._cnpj,
      email: this._email,
    };
  }
}
