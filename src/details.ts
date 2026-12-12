import { lookupItem } from "./data.js";
import type { MediaItem } from "./types.js";
import {
    formatNumber,
    formatDuration,
    formatDate
} from "./format.js";
import { requireElement } from "./dom.js";
import {
    validateWatchedWith,
    validateEmail,
    validatePhone,
    validateRating,
    validateReview,
    validateConsent
} from "./validators.js";
import {
    setupFormValidation,
    type FieldValidator,
    type FormValidation
} from "./form-validation.js";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

const movie: MediaItem | null = movieId
    ? lookupItem(movieId)
    : null;

const title = requireElement("#movie-title", HTMLHeadingElement);
const breadcrumb = requireElement("#breadcrumb-title", HTMLSpanElement);
const intro = requireElement("#movie-intro", HTMLParagraphElement);
const tableBody = requireElement("#movie-table", HTMLTableSectionElement);

function addTableRow(
    parameter: string,
    value: string,
    description: string
): void {
    const row = document.createElement("tr");

    [parameter, value, description].forEach((text) => {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.appendChild(cell);
    });

    tableBody.appendChild(row);
}

if (!movie) {
    document.title = "Позицію не знайдено | FILM CATALOG";
    title.textContent = "Позицію не знайдено";
    breadcrumb.textContent = "Позицію не знайдено";
    intro.textContent =
        "На жаль, фільм або серіал із таким кодом відсутній у каталозі.";

    requireElement(".details-layout", HTMLDivElement).hidden = true;
    requireElement("#versions", HTMLElement).hidden = true;
    requireElement("#review", HTMLElement).hidden = true;
} else {
    const type = movie.type === "series" ? "Серіал" : "Фільм";

    const totalEpisodes = movie.seasons.reduce(
        (sum, season) => sum + season.episodes,
        0
    );

    const duration = movie.type === "series"
        ? `${formatNumber(movie.seasons.length)} сезонів, ${formatNumber(totalEpisodes)} серій`
        : formatDuration(movie.duration);

    document.title =
        `${movie.title} — детальна інформація | FILM CATALOG`;

    requireElement(
        'meta[name="description"]',
        HTMLMetaElement
    ).content =
        `Детальна інформація про ${movie.title}: опис, жанр, рік виходу та характеристики.`;

    title.textContent = movie.title;
    breadcrumb.textContent = movie.title;
    intro.textContent = movie.description;

    const poster = requireElement("#movie-poster", HTMLImageElement);
    poster.src = movie.imageUrl;
    poster.alt = movie.imageAlt;
    poster.title = movie.title;

    const oldSource = document.getElementById("poster-png");

    if (oldSource) {
        oldSource.remove();
    }

    requireElement("#poster-caption", HTMLElement).textContent =
        `Постер: ${movie.title}`;

    requireElement("#description-one", HTMLParagraphElement).textContent =
        movie.description;

    requireElement("#description-two", HTMLParagraphElement).textContent =
        movie.inStock
            ? "Позиція доступна в каталозі."
            : "Позиція наразі недоступна.";

    requireElement("#movie-genre", HTMLSpanElement).textContent =
        movie.category;

    requireElement("#info-title", HTMLElement).textContent = movie.title;
    requireElement("#info-genre", HTMLElement).textContent = movie.category;
    requireElement("#info-year", HTMLElement).textContent =
        formatNumber(movie.releaseYear);
    requireElement("#info-duration", HTMLElement).textContent = duration;
    requireElement("#info-type", HTMLElement).textContent = type;

    tableBody.replaceChildren();

    addTableRow("Назва", movie.title, "Назва вибраного матеріалу");
    addTableRow("Жанр", movie.category, "Жанрова категорія");
    addTableRow(
        "Рік виходу",
        formatNumber(movie.releaseYear),
        "Рік прем'єри"
    );
    addTableRow("Тривалість", duration, "Тривалість перегляду");
    addTableRow("Тип", type, "Формат матеріалу");
    addTableRow(
        "Дата додавання",
        formatDate(movie.addedAt),
        "Дата внесення до каталогу"
    );
    addTableRow(
        "Наявність",
        movie.inStock ? "Є в наявності" : "Немає в наявності",
        "Статус позиції в каталозі"
    );

    if (movie.seasons.length === 0) {
        addTableRow(
            "Сезони",
            "Не застосовується",
            "Це повнометражний фільм"
        );
    } else {
        movie.seasons.forEach((season) => {
            addTableRow(
                `Сезон ${season.season}`,
                `${season.year} рік, ${season.episodes} серій`,
                "Інформація про сезон серіалу"
            );
        });
    }
}

console.log(
    `Сторінка деталей завантажена: ${movie ? movie.code : "позицію не знайдено"}`
);

// Валідація форми відгуку
const reviewForm = document.querySelector("#review-form");

if (reviewForm instanceof HTMLFormElement) {
    const reviewValidators = new Map<string, FieldValidator>([
        [
            "name",
            (value) => {
                const name = typeof value === "string"
                    ? value.trim()
                    : "";

                if (name.length < 2) {
                    return "Ім'я повинно містити щонайменше 2 символи.";
                }

                if (name.length > 50) {
                    return "Ім'я не повинно перевищувати 50 символів.";
                }

                return "";
            }
        ],
        ["email", validateEmail],
        ["phone", validatePhone],
        ["rating", validateRating],
        ["watchedWith", validateWatchedWith],
        ["review", validateReview],
        ["agreement", validateConsent]
    ]);

    const reviewValidation: FormValidation = setupFormValidation(
        reviewForm,
        reviewValidators
    );

    reviewForm.addEventListener("submit", (event: SubmitEvent) => {
        event.preventDefault();

        if (!reviewValidation.validateForm()) {
            return;
        }

        let successMessage = reviewForm.nextElementSibling;

        if (
            !(successMessage instanceof HTMLParagraphElement) ||
            !successMessage.classList.contains("success-message")
        ) {
            const newMessage = document.createElement("p");
            newMessage.className = "success-message";
            newMessage.setAttribute("role", "status");

            reviewForm.insertAdjacentElement("afterend", newMessage);
            successMessage = newMessage;
        }

        successMessage.textContent =
            "Відгук успішно перевірено! Усі поля заповнені правильно.";
    });

    reviewForm.addEventListener("input", () => {
        const successMessage = reviewForm.nextElementSibling;

        if (
            successMessage instanceof HTMLParagraphElement &&
            successMessage.classList.contains("success-message")
        ) {
            successMessage.remove();
        }
    });

    reviewForm.addEventListener("reset", () => {
        const successMessage = reviewForm.nextElementSibling;

        if (
            successMessage instanceof HTMLParagraphElement &&
            successMessage.classList.contains("success-message")
        ) {
            successMessage.remove();
        }
    });
}