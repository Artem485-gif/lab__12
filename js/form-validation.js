import { getValidationMessage } from "./messages.js";
export function isFormField(element) {
    return element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement;
}
function getFields(form) {
    return Array.from(form.elements).filter((element) => element instanceof Element && isFormField(element));
}
function getFieldValue(input, form) {
    if (input instanceof HTMLInputElement) {
        if (input.type === "checkbox") {
            return input.checked;
        }
        if (input.type === "radio") {
            const selected = getFields(form).find((field) => field instanceof HTMLInputElement &&
                field.type === "radio" &&
                field.name === input.name &&
                field.checked);
            return selected instanceof HTMLInputElement
                ? selected.value
                : "";
        }
    }
    return input.value;
}
function getErrorElement(input) {
    const errorId = `${input.id || input.name}-error`;
    let error = document.getElementById(errorId);
    if (!(error instanceof HTMLElement)) {
        error = document.createElement("small");
        error.id = errorId;
        error.className = "field-error";
        error.setAttribute("aria-live", "polite");
        const container = input.closest("fieldset") ??
            input.closest("p") ??
            input.parentElement;
        if (!container) {
            throw new Error(`Не знайдено контейнер для поля ${input.name}.`);
        }
        container.appendChild(error);
    }
    const describedBy = (input.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter(Boolean);
    if (!describedBy.includes(errorId)) {
        describedBy.push(errorId);
    }
    input.setAttribute("aria-describedby", describedBy.join(" "));
    return error;
}
function showError(input, message) {
    const error = getErrorElement(input);
    if (message) {
        input.setAttribute("aria-invalid", "true");
        error.textContent = message;
    }
    else {
        input.removeAttribute("aria-invalid");
        error.textContent = "";
    }
}
function getFieldLabel(input) {
    const label = input.labels?.[0];
    if (label) {
        return label.textContent?.trim() ?? "";
    }
    return input.name || input.id || "Поле";
}
function getSummaryElement(form) {
    const existingSummary = form.querySelector(".error-summary");
    if (existingSummary instanceof HTMLElement) {
        return existingSummary;
    }
    const summary = document.createElement("div");
    summary.className = "error-summary";
    summary.setAttribute("role", "alert");
    summary.setAttribute("tabindex", "-1");
    summary.setAttribute("aria-live", "assertive");
    form.prepend(summary);
    return summary;
}
function renderErrorSummary(form, invalidFields) {
    const summary = getSummaryElement(form);
    summary.replaceChildren();
    if (invalidFields.length === 0) {
        summary.hidden = true;
        return;
    }
    const heading = document.createElement("h3");
    heading.textContent = `Знайдено помилок: ${invalidFields.length}`;
    const list = document.createElement("ul");
    invalidFields.forEach(({ input, message }) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${input.id}`;
        link.textContent = `${getFieldLabel(input)}: ${message}`;
        link.addEventListener("click", () => {
            input.focus();
        });
        item.appendChild(link);
        list.appendChild(item);
    });
    summary.append(heading, list);
    summary.hidden = false;
}
export function validateField(input, form, validator) {
    input.setCustomValidity("");
    const nativeMessage = input.validity.valid
        ? ""
        : input instanceof HTMLInputElement
            ? getValidationMessage(input)
            : "Перевірте правильність заповнення поля.";
    let customMessage = "";
    if (!nativeMessage && validator) {
        customMessage = validator(getFieldValue(input, form), input) || "";
    }
    const message = nativeMessage || customMessage;
    input.setCustomValidity(customMessage);
    showError(input, message);
    return message === "";
}
export function setupFormValidation(form, validators = new Map()) {
    const touchedFields = new WeakSet();
    function getValidator(input) {
        return validators.get(input.name) ??
            validators.get(input.id);
    }
    function getValidationTargets() {
        const targets = [];
        const processedRadioGroups = new Set();
        getFields(form).forEach((input) => {
            if (!input.willValidate) {
                return;
            }
            if (input instanceof HTMLInputElement &&
                input.type === "radio") {
                if (processedRadioGroups.has(input.name)) {
                    return;
                }
                processedRadioGroups.add(input.name);
            }
            targets.push(input);
        });
        return targets;
    }
    function validateForm() {
        const invalidFields = [];
        getValidationTargets().forEach((input) => {
            touchedFields.add(input);
            const isValid = validateField(input, form, getValidator(input));
            if (!isValid) {
                invalidFields.push({
                    input,
                    message: input.validationMessage ||
                        getErrorElement(input).textContent ||
                        "Некоректне значення."
                });
            }
        });
        renderErrorSummary(form, invalidFields);
        return invalidFields.length === 0;
    }
    form.addEventListener("focusout", (event) => {
        if (!(event.target instanceof Element) ||
            !isFormField(event.target)) {
            return;
        }
        const input = event.target;
        if (!input.willValidate) {
            return;
        }
        touchedFields.add(input);
        validateField(input, form, getValidator(input));
    });
    function handleInput(event) {
        if (!(event.target instanceof Element) ||
            !isFormField(event.target)) {
            return;
        }
        const input = event.target;
        if (!input.willValidate || !touchedFields.has(input)) {
            return;
        }
        validateField(input, form, getValidator(input));
    }
    form.addEventListener("input", handleInput);
    form.addEventListener("change", handleInput);
    form.addEventListener("submit", (event) => {
        if (!validateForm()) {
            event.preventDefault();
            getSummaryElement(form).focus();
        }
    });
    form.addEventListener("reset", () => {
        window.setTimeout(() => {
            getValidationTargets().forEach((input) => {
                input.setCustomValidity("");
                showError(input, "");
            });
            const summary = form.querySelector(".error-summary");
            if (summary instanceof HTMLElement) {
                summary.hidden = true;
                summary.replaceChildren();
            }
        }, 0);
    });
    return {
        validateForm,
        validateField: (input) => validateField(input, form, getValidator(input))
    };
}
//# sourceMappingURL=form-validation.js.map