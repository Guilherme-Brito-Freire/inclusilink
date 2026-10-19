package br.edu.fatec.inclusilink.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = CompanyCnpjValidator.class)
public @interface CompanyCnpj {
    String message() default "Cnpj invalid";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
