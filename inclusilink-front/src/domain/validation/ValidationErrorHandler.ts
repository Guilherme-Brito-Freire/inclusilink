import { ValidationError, ValidationAggregateError } from "./ValidationError";

export interface ErrorReport {
  hasErrors: boolean;
  message: string;
  fieldErrors: Record<string, string>;
}

export class ValidationErrorHandler {
  /**
   * Trata um erro capturado (ValidationError, ValidationAggregateError ou genérico)
   */
  public static handle(error: unknown): ErrorReport {
    if (error instanceof ValidationError) {
      return {
        hasErrors: true,
        message: error.message,
        fieldErrors: { [error.field]: error.message },
      };
    }

    if (error instanceof ValidationAggregateError) {
      return {
        hasErrors: true,
        message: error.message,
        fieldErrors: error.getFieldMap(),
      };
    }

    if (error instanceof Error) {
      return {
        hasErrors: true,
        message: error.message,
        fieldErrors: { global: error.message },
      };
    }

    return {
      hasErrors: true,
      message: "Ocorreu um erro inesperado de validação.",
      fieldErrors: { global: String(error) },
    };
  }

  /**
   * Executa uma função com validação segura e retorna o resultado ou o relatório de erros
   */
  public static executeSafe<T>(action: () => T): { result?: T; report?: ErrorReport } {
    try {
      const result = action();
      return { result };
    } catch (err) {
      return { report: this.handle(err) };
    }
  }
}
