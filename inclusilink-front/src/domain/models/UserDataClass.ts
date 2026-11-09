import { ValidationError } from "../validation/ValidationError";
import { validateCpf, validateEmail, validatePassword } from "../validation/rules";

export class UserDataClass {
  private _id?: number;
  private _username!: string;
  private _email!: string;
  private _password?: string;
  private _cpf?: string;
  private _role: string = "ROLE_CUSTOMER";
  private _companyId?: number;
  private _cv?: string;

  constructor(data?: {
    id?: number;
    username: string;
    email: string;
    password?: string;
    cpf?: string;
    role?: string;
    companyId?: number;
    cv?: string;
  }) {
    if (data) {
      if (data.id !== undefined) this.id = data.id;
      this.username = data.username;
      this.email = data.email;
      if (data.password !== undefined) this.password = data.password;
      if (data.cpf !== undefined) this.cpf = data.cpf;
      if (data.role !== undefined) this.role = data.role;
      if (data.companyId !== undefined) this.companyId = data.companyId;
      if (data.cv !== undefined) this.cv = data.cv;
    }
  }

  public get id(): number | undefined {
    return this._id;
  }

  public set id(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("id", "O ID do usuário deve ser um número positivo.", value);
    }
    this._id = value;
  }

  public get username(): string {
    return this._username;
  }

  public set username(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("username", "O nome de usuário não pode ficar em branco.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 3 || trimmed.length > 50) {
      throw new ValidationError("username", "O nome de usuário deve ter entre 3 e 50 caracteres.", value);
    }
    this._username = trimmed;
  }

  public get email(): string {
    return this._email;
  }

  public set email(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("email", "O e-mail é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (!validateEmail(trimmed)) {
      throw new ValidationError("email", "Formato de e-mail inválido.", value);
    }
    this._email = trimmed;
  }

  public get password(): string | undefined {
    return this._password;
  }

  public set password(value: string | undefined) {
    if (value !== undefined) {
      if (!validatePassword(value)) {
        throw new ValidationError(
          "password",
          "A senha deve ter entre 8 e 30 caracteres e conter ao menos letras e números.",
          value
        );
      }
      this._password = value;
    } else {
      this._password = undefined;
    }
  }

  public get cpf(): string | undefined {
    return this._cpf;
  }

  public set cpf(value: string | undefined) {
    if (value && value.trim()) {
      const clean = value.replace(/\D/g, "");
      if (!validateCpf(clean)) {
        throw new ValidationError("cpf", "O CPF informado é inválido.", value);
      }
      this._cpf = clean;
    } else {
      this._cpf = undefined;
    }
  }

  public get role(): string {
    return this._role;
  }

  public set role(value: string) {
    const validRoles = ["ROLE_CUSTOMER", "ROLE_COMPANY", "ROLE_ADMIN", "candidato", "empresa"];
    if (!value || !validRoles.includes(value)) {
      throw new ValidationError("role", `Papel de usuário inválido: ${value}.`, value);
    }
    this._role = value;
  }

  public get companyId(): number | undefined {
    return this._companyId;
  }

  public set companyId(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("companyId", "O ID da empresa deve ser um número positivo.", value);
    }
    this._companyId = value;
  }

  public get cv(): string | undefined {
    return this._cv;
  }

  public set cv(value: string | undefined) {
    if (value !== undefined && value.length > 10000) {
      throw new ValidationError("cv", "O currículo excede o limite máximo permitido de caracteres.", value);
    }
    this._cv = value;
  }

  public toJSON() {
    return {
      id: this._id,
      username: this._username,
      email: this._email,
      password: this._password,
      cpf: this._cpf,
      role: this._role,
      companyId: this._companyId,
      cv: this._cv,
    };
  }
}
