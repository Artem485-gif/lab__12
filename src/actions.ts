import { pluralizeFilms } from "./format.js";

export const CARD_ACTIONS = [
    "favorite",
    "toggle-description"
] as const;

export type CardAction = typeof CARD_ACTIONS[number];

export function isCardAction(
    value: string | undefined
): value is CardAction {
    return CARD_ACTIONS.some((action) => action === value);
}

function assertNever(value: never): never {
    throw new Error(`Невідома дія картки: ${value}`);
}

export function setupCatalogActions(
    catalog: HTMLElement,
    favoritesCount: HTMLElement
): void {
    const favorites = new Set<string>();

    catalog.addEventListener("click", (event: MouseEvent) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest("button[data-action]");

        if (!(button instanceof HTMLButtonElement)) {
            return;
        }

        if (!catalog.contains(button)) {
            return;
        }

        const card = button.closest(".movie-card");

        if (!(card instanceof HTMLElement)) {
            return;
        }

        const movieCode = card.dataset.id;

        if (!movieCode || !isCardAction(button.dataset.action)) {
            return;
        }

        const action = button.dataset.action;

        switch (action) {
            case "favorite":
                if (favorites.has(movieCode)) {
                    favorites.delete(movieCode);
                    button.setAttribute("aria-pressed", "false");
                    button.textContent = "У вибране";
                } else {
                    favorites.add(movieCode);
                    button.setAttribute("aria-pressed", "true");
                    button.textContent = "У вибраному";
                }

                favoritesCount.textContent =
                    `У вибраному ${pluralizeFilms(favorites.size)}`;
                break;

            case "toggle-description": {
                const description = card.querySelector(".movie-description");

                if (!(description instanceof HTMLParagraphElement)) {
                    return;
                }

                const isExpanded =
                    button.getAttribute("aria-expanded") === "true";

                description.hidden = isExpanded;
                button.setAttribute("aria-expanded", String(!isExpanded));
                button.textContent = isExpanded
                    ? "Показати опис"
                    : "Сховати опис";
                break;
            }

            default:
                assertNever(action);
        }
    });
}