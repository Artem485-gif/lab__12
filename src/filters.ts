import {
    DEFAULT_STATE,
    type FilterState,
    type SortKey
} from "./collection.js";
import type { Category } from "./types.js";
import { readText } from "./form-values.js";

const CATEGORIES: readonly Category[] = [
    "Фантастика",
    "Трилер",
    "Драма",
    "Бойовик",
    "Комедія",
    "Фентезі"
];

const SORT_KEYS: readonly SortKey[] = [
    "title-asc",
    "year-asc",
    "year-desc",
    "duration-asc",
    "duration-desc",
    "added-desc"
];

export function isCategory(value: string): boolean {
    return value === "all" ||
        CATEGORIES.some((category) => category === value);
}

export function isSortKey(value: string): value is SortKey {
    return SORT_KEYS.some((sortKey) => sortKey === value);
}

export function readFilterState(data: FormData): FilterState {
    const query = readText(data, "query");
    const category = readText(data, "category");
    const sort = readText(data, "sort");

    return {
        query,
        category: isCategory(category)
            ? category
            : DEFAULT_STATE.category,
        sort: isSortKey(sort)
            ? sort
            : DEFAULT_STATE.sort
    };
}