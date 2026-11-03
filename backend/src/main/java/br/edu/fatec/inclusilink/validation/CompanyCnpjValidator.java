package br.edu.fatec.inclusilink.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class CompanyCnpjValidator implements ConstraintValidator<CompanyCnpj, String> {
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true;
        }
        return isValidCnpj(value);
    }

    private static int dv(String base, int[] w) {
        int s = 0;
        for (int i = 0; i < w.length; i++) s += (base.charAt(i) - 48) * w[i];
        int r = s % 11;
        return r < 2 ? 0 : 11 - r;
    }

    public static boolean isValidCnpj(String cnpj) {
        cnpj = cnpj.replaceAll("[./-]", "").toUpperCase();
        if (!cnpj.matches("[A-Z0-9]{12}\\d{2}")) return false;
        if (cnpj.matches("(.)\\1{13}")) return false; // repetidos
        int[] w1 = {5,4,3,2,9,8,7,6,5,4,3,2};
        int[] w2 = {6,5,4,3,2,9,8,7,6,5,4,3,2};
        int d1 = dv(cnpj.substring(0, 12), w1);
        int d2 = dv(cnpj.substring(0, 12) + d1, w2);
        return d1 == cnpj.charAt(12) - '0' && d2 == cnpj.charAt(13) - '0';
    }
}
