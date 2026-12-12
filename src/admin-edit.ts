import { movies } from "./data.js";
import {
    validateCode,
    validateTitle,
    validateUnique,
    validateYear,
    validateDuration,
    validateDescription
} from "./validators.js";
import {
    setupFormValidation,
    type FieldValidator
} from "./form-validation.js";
import { formDataToItem } from "./form-to-item.js";
import { requireElement } from "./dom.js";
import type { MediaItem } from "./types.js";

const form = requireElement("#item-form", HTMLFormElement);
const summary = requireElement("#item-error-summary", HTMLDivElement);
const heading = requireElement("#edit-heading", HTMLElement);

const params = new URLSearchParams(window.location.search);
const requestedId = params.get("id");
const movieIndex = requestedId?.match(/^movie-(\d+)$/);
const indexText = movieIndex?.[1];

const movie: MediaItem | null = indexText !== undefined
    ? movies[Number(indexText) - 1] ?? null
    : requestedId
        ? movies.find((item) => item.code === requestedId) ?? null
        : null;

if (!movie) {
    form.hidden = true;

    const message = document.createElement("p");
    message.textContent = "Не вдалося знайти фільм або серіал для редагування.";
    message.className = "error-message";

    form.before(message);
} else {
    const typeField = requireElement("#item-type", HTMLSelectElement);
    const codeField = requireElement("#item-code", HTMLInputElement);
    const titleField = requireElement("#item-title", HTMLInputElement);
    const categoryField = requireElement("#item-category", HTMLSelectElement);
    const imageField = requireElement("#item-image", HTMLInputElement);
    const imageAltField = requireElement("#item-image-alt", HTMLInputElement);
    const durationField = requireElement("#item-duration", HTMLInputElement);
    const seasonCountField = requireElement("#item-seasons", HTMLInputElement);
    const episodesField = requireElement("#item-episodes", HTMLInputElement);
    const yearField = requireElement("#item-year", HTMLInputElement);
    const dateField = requireElement("#item-date", HTMLInputElement);
    const descriptionField = requireElement("#item-description", HTMLTextAreaElement);
    const stockField = requireElement("#item-stock", HTMLInputElement);
    const watchedField = requireElement("#item-watched", HTMLInputElement);

    const previewSection = requireElement(
        "#item-preview-section",
        HTMLElement
    );
    const preview = requireElement("#item-preview", HTMLDivElement);
    const jsonOutput = requireElement("#item-json", HTMLPreElement);
    const seasonsHint = requireElement("#seasons-hint", HTMLElement);

    const currentYear = new Date().getFullYear();
    const today = new Date().toISOString().slice(0, 10);

    yearField.max = String(currentYear + 1);
    dateField.min = "1900-01-01";
    dateField.max = today;

    function setParentVisibility(
        field: HTMLElement,
        hidden: boolean
    ): void {
        const parent = field.closest("p");

        if (parent instanceof HTMLParagraphElement) {
            parent.hidden = hidden;
        }
    }

    function toggleTypeFields(): void {
        const isFilm = typeField.value === "film";
        const isSeries = typeField.value === "series";

        durationField.disabled = !isFilm;
        durationField.required = isFilm;

        seasonCountField.disabled = !isSeries;
        seasonCountField.required = isSeries;

        episodesField.disabled = !isSeries;
        episodesField.required = isSeries;

        setParentVisibility(durationField, !isFilm);
        setParentVisibility(seasonCountField, !isSeries);
        setParentVisibility(episodesField, !isSeries);

        seasonsHint.hidden = !isSeries;

        if (!isFilm) {
            durationField.value = "";
        }

        if (!isSeries) {
            seasonCountField.value = "";
            episodesField.value = "";
        }
    }

    function fillForm(): void {
    const currentMovie = movie;

    if (!currentMovie) {
        return;
    }

    codeField.value = currentMovie.code;
    titleField.value = currentMovie.title;
    typeField.value = currentMovie.type;
    categoryField.value = currentMovie.category;
    imageField.value = currentMovie.imageUrl;
    imageAltField.value = currentMovie.imageAlt;
    yearField.value = String(currentMovie.releaseYear);
    dateField.value = currentMovie.addedAt;
    descriptionField.value = currentMovie.description;
    stockField.checked = currentMovie.inStock;
    watchedField.checked = currentMovie.watched;

    if (currentMovie.type === "film") {
        durationField.value = String(currentMovie.duration);
    } else {
        seasonCountField.value = String(currentMovie.seasons.length);
        episodesField.value = String(
            currentMovie.seasons[0]?.episodes ?? ""
        );
    }

    toggleTypeFields();
    }

    const validators = new Map<string, FieldValidator>([
        [
            "code",
            (value) => {
                const error = validateCode(value);

                if (error) {
                    return error;
                }

                return validateUnique(
                    value,
                    movies.map((item) => item.code),
                    movie.code
                );
            }
        ],
        [
            "title",
            (value) => {
                const error = validateTitle(value);

                if (error) {
                    return error;
                }

                return validateUnique(
                    value,
                    movies.map((item) => item.title),
                    movie.title
                );
            }
        ],
        [
            "releaseYear",
            (value) => validateYear(value, currentYear)
        ],
        [
            "duration",
            (value) => typeField.value !== "film"
                ? ""
                : validateDuration(value)
        ],
        [
            "seasonCount",
            (value) => {
                if (typeField.value !== "series") {
                    return "";
                }

                const text = typeof value === "string" ? value.trim() : "";
                const count = Number(text);

                if (!text) {
                    return "Вкажіть кількість сезонів.";
                }

                if (!Number.isInteger(count) || count < 1 || count > 100) {
                    return "Кількість сезонів повинна бути від 1 до 100.";
                }

                return "";
            }
        ],
        [
            "episodesPerSeason",
            (value) => {
                if (typeField.value !== "series") {
                    return "";
                }

                const text = typeof value === "string" ? value.trim() : "";
                const count = Number(text);

                if (!text) {
                    return "Вкажіть кількість серій у сезоні.";
                }

                if (!Number.isInteger(count) || count < 1 || count > 100) {
                    return "Кількість серій повинна бути від 1 до 100.";
                }

                return "";
            }
        ],
        [
            "description",
            (value) => validateDescription(value)
        ],
        [
            "addedAt",
            (value) => {
                const date = typeof value === "string" ? value : "";

                if (!date) {
                    return "Вкажіть дату додавання.";
                }

                if (date < dateField.min || date > dateField.max) {
                    return "Дата повинна бути в межах від 01.01.1900 до сьогодні.";
                }

                return "";
            }
        ],
        [
            "imageAlt",
            (value) => {
                const text = typeof value === "string" ? value.trim() : "";

                return text.length > 150
                    ? "Альтернативний опис не повинен перевищувати 150 символів."
                    : "";
            }
        ]
    ]);

    const validation = setupFormValidation(form, validators);

    function addPreviewRow(
        container: HTMLElement,
        label: string,
        value: string | number
    ): void {
        const paragraph = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = `${label}: `;
        paragraph.append(strong, document.createTextNode(String(value)));

        container.appendChild(paragraph);
    }

    function showPreview(item: MediaItem): void {
        preview.replaceChildren();

        const title = document.createElement("h3");
        title.textContent = item.title;
        preview.appendChild(title);

        const image = document.createElement("img");
        image.src = item.imageUrl;
        image.alt = item.imageAlt || item.title;
        image.width = 180;
        image.loading = "lazy";
        preview.appendChild(image);

        addPreviewRow(preview, "Код", item.code);
        addPreviewRow(
            preview,
            "Тип",
            item.type === "film" ? "Фільм" : "Серіал"
        );
        addPreviewRow(preview, "Жанр", item.category);
        addPreviewRow(preview, "Рік виходу", item.releaseYear);
        addPreviewRow(
            preview,
            "Тривалість",
            item.duration === null
                ? "Не застосовується"
                : `${item.duration} хв`
        );
        addPreviewRow(preview, "Опис", item.description);
        addPreviewRow(
            preview,
            "Наявність",
            item.inStock ? "Є в наявності" : "Немає"
        );
        addPreviewRow(
            preview,
            "Переглянуто",
            item.watched ? "Так" : "Ні"
        );

        if (item.type === "series") {
            addPreviewRow(preview, "Кількість сезонів", item.seasons.length);

            item.seasons.forEach((season) => {
                addPreviewRow(
                    preview,
                    `Сезон ${season.season}`,
                    `${season.episodes} серій, ${season.year} рік`
                );
            });
        }

        jsonOutput.textContent = JSON.stringify(item, null, 4);
        previewSection.hidden = false;
        previewSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    typeField.addEventListener("change", toggleTypeFields);

    form.addEventListener("submit", (event: SubmitEvent) => {
        event.preventDefault();

        summary.hidden = true;
        summary.replaceChildren();

        if (!validation.validateForm()) {
            return;
        }

        const result = formDataToItem(new FormData(form), movie);

        if (!result.ok) {
            summary.textContent = `${result.field}: ${result.message}`;
            summary.hidden = false;
            summary.focus();
            return;
        }

        showPreview(result.item);
    });

    form.addEventListener("reset", () => {
        previewSection.hidden = true;
        preview.replaceChildren();
        jsonOutput.textContent = "";

        window.setTimeout(() => {
            fillForm();
            summary.hidden = true;
            summary.replaceChildren();
        }, 0);
    });

    heading.textContent = `Редагування: ${movie.title}`;
    document.title = `Редагування: ${movie.title} — FILM CATALOG`;

    fillForm();
}
