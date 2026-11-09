export class ValidationError extends Error {
  public readonly field: string;
  public readonly invalidValue?: unknown;

  constructor(field: string, message: string, invalidValue?: unknown) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.invalidValue = invalidValue;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class ValidationAggregateError extends Error {
  public readonly errors: ValidationError[];

  constructor(errors: ValidationError[], message = "Erros de validação encontrados") {
    super(message);
    this.name = "ValidationAggregateError";
    this.errors = errors;
    Object.setPrototypeOf(this, ValidationAggregateError.prototype);
  }

  public getFieldMap(): Record<string, string> {
    const map: Record<string, string> = {};
    for (const err of this.errors) {
      if (!map[err.field]) {
        map[err.field] = err.message;
      }
    }
    return map;
  }
}
