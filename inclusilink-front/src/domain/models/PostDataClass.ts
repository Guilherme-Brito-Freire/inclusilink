import { ValidationError } from "../validation/ValidationError";
import { CommentDataClass } from "./CommentDataClass";

export class PostDataClass {
  private _id?: number;
  private _name!: string;
  private _description?: string;
  private _content!: string;
  private _tag?: string;
  private _location?: string;
  private _bannerHighlight?: string;
  private _likes: number = 0;
  private _authorId?: number;
  private _authorName?: string;
  private _accessibilityFeatures: string[] = [];
  private _highlights: string[] = [];
  private _comments: CommentDataClass[] = [];
  private _createdAt?: string;

  constructor(data?: {
    id?: number;
    name: string;
    description?: string;
    content: string;
    tag?: string;
    location?: string;
    bannerHighlight?: string;
    likes?: number;
    authorId?: number;
    authorName?: string;
    accessibilityFeatures?: string[];
    highlights?: string[];
    comments?: CommentDataClass[];
    createdAt?: string;
  }) {
    if (data) {
      if (data.id !== undefined) this.id = data.id;
      this.name = data.name;
      if (data.description !== undefined) this.description = data.description;
      this.content = data.content;
      if (data.tag !== undefined) this.tag = data.tag;
      if (data.location !== undefined) this.location = data.location;
      if (data.bannerHighlight !== undefined) this.bannerHighlight = data.bannerHighlight;
      if (data.likes !== undefined) this.likes = data.likes;
      if (data.authorId !== undefined) this.authorId = data.authorId;
      if (data.authorName !== undefined) this._authorName = data.authorName;
      if (data.accessibilityFeatures) this.accessibilityFeatures = data.accessibilityFeatures;
      if (data.highlights) this.highlights = data.highlights;
      if (data.comments) this.comments = data.comments;
      if (data.createdAt !== undefined) this._createdAt = data.createdAt;
    }
  }

  public get id(): number | undefined {
    return this._id;
  }

  public set id(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("id", "O ID do post deve ser um número positivo.", value);
    }
    this._id = value;
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("name", "O título da publicação é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 150) {
      throw new ValidationError("name", "O título da publicação deve ter entre 2 e 150 caracteres.", value);
    }
    this._name = trimmed;
  }

  public get description(): string | undefined {
    return this._description;
  }

  public set description(value: string | undefined) {
    if (value && value.length > 500) {
      throw new ValidationError("description", "A descrição breve não pode ultrapassar 500 caracteres.", value);
    }
    this._description = value?.trim();
  }

  public get content(): string {
    return this._content;
  }

  public set content(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("content", "O conteúdo da publicação é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 5000) {
      throw new ValidationError("content", "O conteúdo da publicação deve ter entre 2 e 5000 caracteres.", value);
    }
    this._content = trimmed;
  }

  public get tag(): string | undefined {
    return this._tag;
  }

  public set tag(value: string | undefined) {
    this._tag = value?.trim();
  }

  public get location(): string | undefined {
    return this._location;
  }

  public set location(value: string | undefined) {
    this._location = value?.trim();
  }

  public get bannerHighlight(): string | undefined {
    return this._bannerHighlight;
  }

  public set bannerHighlight(value: string | undefined) {
    this._bannerHighlight = value?.trim();
  }

  public get likes(): number {
    return this._likes;
  }

  public set likes(value: number) {
    if (typeof value !== "number" || value < 0) {
      throw new ValidationError("likes", "O número de curtidas não pode ser negativo.", value);
    }
    this._likes = value;
  }

  public get authorId(): number | undefined {
    return this._authorId;
  }

  public set authorId(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("authorId", "O ID do autor deve ser um número positivo.", value);
    }
    this._authorId = value;
  }

  public get authorName(): string | undefined {
    return this._authorName;
  }

  public get accessibilityFeatures(): string[] {
    return [...this._accessibilityFeatures];
  }

  public set accessibilityFeatures(value: string[]) {
    if (!Array.isArray(value)) {
      throw new ValidationError("accessibilityFeatures", "Recursos de acessibilidade deve ser uma lista.", value);
    }
    this._accessibilityFeatures = value.map((f) => f.trim()).filter(Boolean);
  }

  public get highlights(): string[] {
    return [...this._highlights];
  }

  public set highlights(value: string[]) {
    if (!Array.isArray(value)) {
      throw new ValidationError("highlights", "Destaques deve ser uma lista.", value);
    }
    this._highlights = value.map((h) => h.trim()).filter(Boolean);
  }

  public get comments(): CommentDataClass[] {
    return [...this._comments];
  }

  public set comments(value: CommentDataClass[]) {
    if (!Array.isArray(value)) {
      throw new ValidationError("comments", "Comentários deve ser uma lista.", value);
    }
    this._comments = value;
  }

  public addComment(comment: CommentDataClass) {
    this._comments.unshift(comment);
  }

  public get createdAt(): string | undefined {
    return this._createdAt;
  }

  public toJSON() {
    return {
      id: this._id,
      name: this._name,
      description: this._description,
      content: this._content,
      tag: this._tag,
      location: this._location,
      bannerHighlight: this._bannerHighlight,
      likes: this._likes,
      authorId: this._authorId,
      authorName: this._authorName,
      accessibilityFeatures: this._accessibilityFeatures,
      highlights: this._highlights,
      comments: this._comments.map((c) => c.toJSON()),
      createdAt: this._createdAt,
    };
  }
}
