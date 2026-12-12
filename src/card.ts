import type { MediaItem } from "./types.js";
import {
    formatDuration,
    formatDate,
    buildDetailsUrl
} from "./format.js";
import { requireElement } from "./dom.js";

function highlightTitle(title: string, query: string): Node[] {
    const normalizedQuery = query.trim().toLocaleLowerCase("uk-UA");

    if (!normalizedQuery) {
        return [document.createTextNode(title)];
    }

    const lowerTitle = title.toLocaleLowerCase("uk-UA");
    const index = lowerTitle.indexOf(normalizedQuery);

    if (index === -1) {
        return [document.createTextNode(title)];
    }

    const mark = document.createElement("mark");
    mark.textContent = title.slice(index, index + normalizedQuery.length);

    return [
        document.createTextNode(title.slice(0, index)),
        mark,
        document.createTextNode(title.slice(index + normalizedQuery.length))
    ];
}

export function createCard(
    movie: MediaItem,
    template: HTMLTemplateElement,
    query = ""
): DocumentFragment {
    const fragment = document.importNode(template.content, true);

    const article = requireElement(
        ".movie-card",
        HTMLElement,
        fragment
    );

    const link = requireElement(
        ".movie-link",
        HTMLAnchorElement,
        fragment
    );

    const image = requireElement(
        ".movie-image",
        HTMLImageElement,
        fragment
    );

    const caption = requireElement(
        ".movie-caption",
        HTMLElement,
        fragment
    );

    const category = requireElement(
        ".movie-category",
        HTMLDataElement,
        fragment
    );

    const year = requireElement(
        ".movie-year",
        HTMLTimeElement,
        fragment
    );

    const duration = requireElement(
        ".movie-duration",
        HTMLDataElement,
        fragment
    );

    const date = requireElement(
        ".movie-date",
        HTMLTimeElement,
        fragment
    );

    const description = requireElement(
        ".movie-description",
        HTMLParagraphElement,
        fragment
    );

    const status = requireElement(
        ".movie-status",
        HTMLParagraphElement,
        fragment
    );

    const favoriteButton = requireElement(
        '[data-action="favorite"]',
        HTMLButtonElement,
        fragment
    );

    const descriptionButton = requireElement(
        '[data-action="toggle-description"]',
        HTMLButtonElement,
        fragment
    );

    article.dataset.id = movie.code;
    article.dataset.inStock = String(movie.inStock);

    link.href = buildDetailsUrl(movie.code);
    link.replaceChildren(...highlightTitle(movie.title, query));

    image.src = movie.imageUrl;
    image.alt = movie.imageAlt;
    image.title = movie.title;

    const posterLabel = document.createElement("strong");
    posterLabel.textContent = "Постер: ";
    caption.replaceChildren(
        posterLabel,
        document.createTextNode(movie.title)
    );

    category.value = movie.category;
    category.textContent = movie.category;

    year.dateTime = String(movie.releaseYear);
    year.textContent = String(movie.releaseYear);

    duration.value = movie.duration === null
        ? ""
        : String(movie.duration);

    duration.textContent = movie.type === "series"
        ? "Серіал"
        : formatDuration(movie.duration);

    date.dateTime = movie.addedAt;
    date.textContent = formatDate(movie.addedAt);

    description.id = `description-${movie.code}`;
    description.textContent = movie.description || "Опис відсутній.";
    description.hidden = true;

    status.textContent = movie.inStock
        ? "Є в наявності"
        : "Немає в наявності";

    favoriteButton.dataset.id = movie.code;
    descriptionButton.setAttribute("aria-controls", description.id);

    return fragment;
}