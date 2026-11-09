import { ValidationError } from "../validation/ValidationError";

export class JobApplicationDataClass {
  private _id?: number;
  private _jobId!: number;
  private _candidateId!: number;
  private _coverLetter?: string;
  private _status: string = "PENDING";
  private _appliedAt?: string;

  constructor(data?: {
    id?: number;
    jobId: number;
    candidateId: number;
    coverLetter?: string;
    status?: string;
    appliedAt?: string;
  }) {
    if (data) {
      if (data.id !== undefined) this.id = data.id;
      this.jobId = data.jobId;
      this.candidateId = data.candidateId;
      if (data.coverLetter !== undefined) this.coverLetter = data.coverLetter;
      if (data.status !== undefined) this.status = data.status;
      if (data.appliedAt !== undefined) this._appliedAt = data.appliedAt;
    }
  }

  public get id(): number | undefined {
    return this._id;
  }

  public set id(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("id", "O ID da candidatura deve ser um número positivo.", value);
    }
    this._id = value;
  }

  public get jobId(): number {
    return this._jobId;
  }

  public set jobId(value: number) {
    if (typeof value !== "number" || value <= 0) {
      throw new ValidationError("jobId", "O ID da vaga é obrigatório e deve ser positivo.", value);
    }
    this._jobId = value;
  }

  public get candidateId(): number {
    return this._candidateId;
  }

  public set candidateId(value: number) {
    if (typeof value !== "number" || value <= 0) {
      throw new ValidationError("candidateId", "O ID do candidato é obrigatório e deve ser positivo.", value);
    }
    this._candidateId = value;
  }

  public get coverLetter(): string | undefined {
    return this._coverLetter;
  }

  public set coverLetter(value: string | undefined) {
    if (value && value.length > 2000) {
      throw new ValidationError("coverLetter", "A carta de apresentação não pode ultrapassar 2000 caracteres.", value);
    }
    this._coverLetter = value?.trim();
  }

  public get status(): string {
    return this._status;
  }

  public set status(value: string) {
    const valid = ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"];
    const upper = value?.toUpperCase();
    if (!upper || !valid.includes(upper)) {
      throw new ValidationError("status", `Status de candidatura inválido: ${value}.`, value);
    }
    this._status = upper;
  }

  public get appliedAt(): string | undefined {
    return this._appliedAt;
  }

  public toJSON() {
    return {
      id: this._id,
      jobId: this._jobId,
      candidateId: this._candidateId,
      coverLetter: this._coverLetter,
      status: this._status,
      appliedAt: this._appliedAt,
    };
  }
}
