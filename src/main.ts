import { movies } from "./data.js";
import { debounce } from "./debounce.js";
import { requireElement } from "./dom.js";
import { renderCatalog } from "./catalog.js";
import { setupCatalogActions } from "./actions.js";
import { formatDuration } from "./format.js";
import {
    DEFAULT_STATE,
    applyFilters,
    calculateStats,
    countByCategory,
    type FilterState,
    type CollectionStats
} from "./collection.js";
import { readFilterState } from "./filters.js";

const catalog = requireElement("#catalog-list", HTMLElement);
const template = requireElement("#movie-card-template", HTMLTemplateElement);
const favoritesCount = requireElement("#favorites-count", HTMLElement);
const filterForm = requireElement("#filter-form", HTMLFormElement);

const watchedCountElement = requireElement("#stats-watched-count", HTMLElement);
const averageDurationElement = requireElement("#stats-average-duration", HTMLElement);
const totalViewingTimeElement = requireElement("#stats-total-viewing-time", HTMLElement);
const categoryStatsElement = requireElement("#stats-by-category", HTMLElement);
const statsDialog = requireElement("#stats-dialog", HTMLDialogElement);
const openStatsButton = requireElement("#open-stats", HTMLButtonElement);
const closeStatsButton = requireElement("#close-stats", HTMLButtonElement);

openStatsButton.addEventListener("click", () => {
    statsDialog.showModal();
});

closeStatsButton.addEventListener("click", () => {
    statsDialog.close();
});

statsDialog.addEventListener("click", (event: MouseEvent) => {
    if (event.target === statsDialog) {
        statsDialog.close();
    }
});

setupCatalogActions(catalog, favoritesCount);

let state: FilterState = { ...DEFAULT_STATE };

const scheduleSearch = debounce((): void => {
    const formData = new FormData(filterForm);
    state = readFilterState(formData);
    updatePage();
}, 250);

function updateStatistics(items: typeof movies): void {
    const stats: CollectionStats = calculateStats(items);
    const categories = countByCategory(items);

    watchedCountElement.textContent =
        `${stats.watchedCount} з ${stats.totalCount}`;

    averageDurationElement.textContent =
        stats.averageDuration === null
            ? "Не вказано"
            : formatDuration(Math.round(stats.averageDuration));

    totalViewingTimeElement.textContent =
        formatDuration(stats.totalViewingTime);

    const categoryText = Object.entries(categories)
        .map(([category, count]) => `${category}: ${count}`)
        .join(" · ");

    categoryStatsElement.textContent =
        categoryText || "Немає даних для статистики";
}

function updatePage(): void {
    const filteredMovies = applyFilters(movies, state);

    renderCatalog(
        filteredMovies,
        catalog,
        template,
        state.query,
        () => filterForm.reset()
    );

    updateStatistics(filteredMovies);
}

filterForm.addEventListener("input", (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) {
        return;
    }

    if (event.target.name !== "query") {
        return;
    }

    scheduleSearch();
});

filterForm.addEventListener("change", (event: Event) => {
    if (
        event.target instanceof HTMLInputElement &&
        event.target.name === "query"
    ) {
        return;
    }

    scheduleSearch.cancel();
    state = readFilterState(new FormData(filterForm));
    updatePage();
});

filterForm.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();

    scheduleSearch.cancel();
    state = readFilterState(new FormData(filterForm));
    updatePage();
});

filterForm.addEventListener("reset", () => {
    scheduleSearch.cancel();
    state = { ...DEFAULT_STATE };
    updatePage();
});

updatePage();