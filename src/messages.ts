export function getValidationMessage(input: HTMLInputElement): string {
    const validity = input.validity;

    if (validity.valueMissing) {
        return "Це поле обов'язкове для заповнення.";
    }

    if (validity.typeMismatch) {
        if (input.type === "email") {
            return "Введіть коректну адресу електронної пошти.";
        }

        if (input.type === "url") {
            return "Введіть коректну вебадресу, наприклад https://example.com.";
        }

        return "Введіть значення правильного формату.";
    }

    if (validity.patternMismatch) {
        return "Значення не відповідає заданому формату.";
    }

    if (validity.tooShort) {
        return `Мінімальна довжина — ${input.minLength} символів.`;
    }

    if (validity.tooLong) {
        return `Максимальна довжина — ${input.maxLength} символів.`;
    }

    if (validity.rangeUnderflow) {
        return `Значення не може бути меншим за ${input.min}.`;
    }

    if (validity.rangeOverflow) {
        return `Значення не може бути більшим за ${input.max}.`;
    }

    if (validity.stepMismatch) {
        return "Введіть значення відповідно до заданого кроку.";
    }

    if (validity.badInput) {
        return "Перевірте правильність введеного значення.";
    }

    if (validity.customError) {
        return input.validationMessage;
    }

    return "";
}