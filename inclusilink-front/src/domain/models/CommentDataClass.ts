import { ValidationError } from "../validation/ValidationError";

export class CommentDataClass {
  private _id?: number;
  private _postId?: number;
  private _authorName!: string;
  private _authorRole?: string;
  private _text!: string;
  private _createdAt?: string;

  constructor(data?: {
    id?: number;
    postId?: number;
    authorName: string;
    authorRole?: string;
    text: string;
    createdAt?: string;
  }) {
    if (data) {
      if (data.id !== undefined) this.id = data.id;
      if (data.postId !== undefined) this.postId = data.postId;
      this.authorName = data.authorName;
      if (data.authorRole !== undefined) this.authorRole = data.authorRole;
      this.text = data.text;
      if (data.createdAt !== undefined) this._createdAt = data.createdAt;
    }
  }

  public get id(): number | undefined {
    return this._id;
  }

  public set id(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("id", "O ID do comentário deve ser um número positivo.", value);
    }
    this._id = value;
  }

  public get postId(): number | undefined {
    return this._postId;
  }

  public set postId(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("postId", "O ID da publicação deve ser um número positivo.", value);
    }
    this._postId = value;
  }

  public get authorName(): string {
    return this._authorName;
  }

  public set authorName(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("authorName", "O nome do autor do comentário é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      throw new ValidationError("authorName", "O nome do autor deve ter entre 2 e 100 caracteres.", value);
    }
    this._authorName = trimmed;
  }

  public get authorRole(): string | undefined {
    return this._authorRole;
  }

  public set authorRole(value: string | undefined) {
    this._authorRole = value?.trim();
  }

  public get text(): string {
    return this._text;
  }

  public set text(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("text", "O conteúdo do comentário é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 1 || trimmed.length > 1000) {
      throw new ValidationError("text", "O comentário deve ter entre 1 e 1000 caracteres.", value);
    }
    this._text = trimmed;
  }

  public get createdAt(): string | undefined {
    return this._createdAt;
  }

  public toJSON() {
    return {
      id: this._id,
      postId: this._postId,
      authorName: this._authorName,
      authorRole: this._authorRole,
      text: this._text,
      createdAt: this._createdAt,
    };
  }
}
