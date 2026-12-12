import { DEFAULT_STATE } from "./collection.js";
import { readText } from "./form-values.js";
const CATEGORIES = [
    "Фантастика",
    "Трилер",
    "Драма",
    "Бойовик",
    "Комедія",
    "Фентезі"
];
const SORT_KEYS = [
    "title-asc",
    "year-asc",
    "year-desc",
    "duration-asc",
    "duration-desc",
    "added-desc"
];
export function isCategory(value) {
    return value === "all" ||
        CATEGORIES.some((category) => category === value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((sortKey) => sortKey === value);
}
export function readFilterState(data) {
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
//# sourceMappingURL=filters.js.map