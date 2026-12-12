import type { MediaItem } from "./types.js";
import { createCard } from "./card.js";

export function createEmptyState(
    query = "",
    onReset: () => void = () => {}
): HTMLElement {
    const container = document.createElement("section");
    container.className = "catalog-empty";

    const title = document.createElement("h3");
    title.textContent = "За вашим запитом нічого не знайдено!";

    const paragraph = document.createElement("p");

    paragraph.textContent = query.trim()
        ? `За запитом «${query.trim()}» фільмів або серіалів не знайдено.`
        : "За вибраними фільтрами фільмів або серіалів не знайдено.";

    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.className = "empty-reset-button";
    resetButton.textContent = "Скинути фільтри";
    resetButton.addEventListener("click", onReset);

    container.append(title, paragraph, resetButton);

    return container;
}

export function renderCatalog(
    movies: MediaItem[],
    catalog: HTMLElement,
    template: HTMLTemplateElement,
    query = "",
    onReset: () => void = () => {}
): number {
    if (movies.length === 0) {
        catalog.replaceChildren(createEmptyState(query, onReset));
        return 0;
    }

    const fragment = document.createDocumentFragment();

    movies.forEach((movie) => {
        fragment.appendChild(createCard(movie, template, query));
    });

    catalog.replaceChildren(fragment);

    return movies.length;
}