import { ValidationError } from "../validation/ValidationError";

export class JobDataClass {
  private _id?: number;
  private _name!: string;
  private _type!: string;
  private _disabilityType!: string;
  private _workModel!: string;
  private _salaryRange!: string;
  private _location!: string;
  private _address!: string;
  private _latitude?: number;
  private _longitude?: number;
  private _fullDescription!: string;
  private _startDate?: string;
  private _expirationDate?: string;
  private _companyId!: number;
  private _companyName?: string;
  private _requirements: string[] = [];
  private _benefits: string[] = [];
  private _accessibilityBadges: string[] = [];

  constructor(data?: {
    id?: number;
    name: string;
    type: string;
    disabilityType: string;
    workModel: string;
    salaryRange: string;
    location: string;
    address: string;
    latitude?: number;
    longitude?: number;
    fullDescription: string;
    startDate?: string;
    expirationDate?: string;
    companyId: number;
    companyName?: string;
    requirements?: string[];
    benefits?: string[];
    accessibilityBadges?: string[];
  }) {
    if (data) {
      if (data.id !== undefined) this.id = data.id;
      this.name = data.name;
      this.type = data.type;
      this.disabilityType = data.disabilityType;
      this.workModel = data.workModel;
      this.salaryRange = data.salaryRange;
      this.location = data.location;
      this.address = data.address;
      if (data.latitude !== undefined) this.latitude = data.latitude;
      if (data.longitude !== undefined) this.longitude = data.longitude;
      this.fullDescription = data.fullDescription;
      if (data.startDate !== undefined) this.startDate = data.startDate;
      if (data.expirationDate !== undefined) this.expirationDate = data.expirationDate;
      this.companyId = data.companyId;
      if (data.companyName !== undefined) this._companyName = data.companyName;
      if (data.requirements) this.requirements = data.requirements;
      if (data.benefits) this.benefits = data.benefits;
      if (data.accessibilityBadges) this.accessibilityBadges = data.accessibilityBadges;
    }
  }

  public get id(): number | undefined {
    return this._id;
  }

  public set id(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value <= 0)) {
      throw new ValidationError("id", "O ID da vaga deve ser um número positivo.", value);
    }
    this._id = value;
  }

  public get name(): string {
    return this._name;
  }

  public set name(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("name", "O título da vaga é obrigatório.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      throw new ValidationError("name", "O título da vaga deve ter entre 2 e 100 caracteres.", value);
    }
    this._name = trimmed;
  }

  public get type(): string {
    return this._type;
  }

  public set type(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("type", "O tipo de contratação é obrigatório (ex: CLT, PJ).", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      throw new ValidationError("type", "O tipo de contratação deve ter entre 2 e 50 caracteres.", value);
    }
    this._type = trimmed;
  }

  public get disabilityType(): string {
    return this._disabilityType;
  }

  public set disabilityType(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("disabilityType", "O tipo de deficiência ou inclusão é obrigatório.", value);
    }
    this._disabilityType = value.trim();
  }

  public get workModel(): string {
    return this._workModel;
  }

  public set workModel(value: string) {
    const valid = ["Presencial", "Híbrido", "Remoto", "hibrido", "remoto", "presencial"];
    if (!value || !valid.includes(value)) {
      throw new ValidationError(
        "workModel",
        "A modalidade de trabalho deve ser 'Presencial', 'Híbrido' ou 'Remoto'.",
        value
      );
    }
    this._workModel = value;
  }

  public get salaryRange(): string {
    return this._salaryRange;
  }

  public set salaryRange(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("salaryRange", "A faixa salarial é obrigatória.", value);
    }
    this._salaryRange = value.trim();
  }

  public get location(): string {
    return this._location;
  }

  public set location(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("location", "A localização da vaga é obrigatória.", value);
    }
    this._location = value.trim();
  }

  public get address(): string {
    return this._address;
  }

  public set address(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("address", "O endereço completo é obrigatório.", value);
    }
    this._address = value.trim();
  }

  public get latitude(): number | undefined {
    return this._latitude;
  }

  public set latitude(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value < -90.0 || value > 90.0)) {
      throw new ValidationError("latitude", "A latitude deve ser um número entre -90.0 e 90.0.", value);
    }
    this._latitude = value;
  }

  public get longitude(): number | undefined {
    return this._longitude;
  }

  public set longitude(value: number | undefined) {
    if (value !== undefined && (typeof value !== "number" || value < -180.0 || value > 180.0)) {
      throw new ValidationError("longitude", "A longitude deve ser um número entre -180.0 e 180.0.", value);
    }
    this._longitude = value;
  }

  public get fullDescription(): string {
    return this._fullDescription;
  }

  public set fullDescription(value: string) {
    if (!value || typeof value !== "string" || !value.trim()) {
      throw new ValidationError("fullDescription", "A descrição completa da vaga é obrigatória.", value);
    }
    const trimmed = value.trim();
    if (trimmed.length < 10 || trimmed.length > 4000) {
      throw new ValidationError("fullDescription", "A descrição deve ter entre 10 e 4000 caracteres.", value);
    }
    this._fullDescription = trimmed;
  }

  public get startDate(): string | undefined {
    return this._startDate;
  }

  public set startDate(value: string | undefined) {
    this._startDate = value;
  }

  public get expirationDate(): string | undefined {
    return this._expirationDate;
  }

  public set expirationDate(value: string | undefined) {
    if (value && this._startDate) {
      if (new Date(value) < new Date(this._startDate)) {
        throw new ValidationError("expirationDate", "A data de expiração não pode ser anterior à data de início.", value);
      }
    }
    this._expirationDate = value;
  }

  public get companyId(): number {
    return this._companyId;
  }

  public set companyId(value: number) {
    if (typeof value !== "number" || value <= 0) {
      throw new ValidationError("companyId", "O ID da empresa deve ser um número positivo.", value);
    }
    this._companyId = value;
  }

  public get companyName(): string | undefined {
    return this._companyName;
  }

  public set companyName(value: string | undefined) {
    this._companyName = value?.trim();
  }

  public get requirements(): string[] {
    return [...this._requirements];
  }

  public set requirements(value: string[]) {
    if (!Array.isArray(value)) {
      throw new ValidationError("requirements", "Requisitos deve ser uma lista.", value);
    }
    this._requirements = value.map((r) => r.trim()).filter(Boolean);
  }

  public get benefits(): string[] {
    return [...this._benefits];
  }

  public set benefits(value: string[]) {
    if (!Array.isArray(value)) {
      throw new ValidationError("benefits", "Benefícios deve ser uma lista.", value);
    }
    this._benefits = value.map((b) => b.trim()).filter(Boolean);
  }

  public get accessibilityBadges(): string[] {
    return [...this._accessibilityBadges];
  }

  public set accessibilityBadges(value: string[]) {
    if (!Array.isArray(value)) {
      throw new ValidationError("accessibilityBadges", "Recursos de acessibilidade deve ser uma lista.", value);
    }
    this._accessibilityBadges = value.map((a) => a.trim()).filter(Boolean);
  }

  public toJSON() {
    return {
      id: this._id,
      name: this._name,
      type: this._type,
      disabilityType: this._disabilityType,
      workModel: this._workModel,
      salaryRange: this._salaryRange,
      location: this._location,
      address: this._address,
      latitude: this._latitude,
      longitude: this._longitude,
      fullDescription: this._fullDescription,
      startDate: this._startDate,
      expirationDate: this._expirationDate,
      companyId: this._companyId,
      companyName: this._companyName,
      requirements: this._requirements,
      benefits: this._benefits,
      accessibilityBadges: this._accessibilityBadges,
    };
  }
}
