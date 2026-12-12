import type {
    Category,
    Film,
    MediaItem,
    Season,
    Series
} from "./types.js";
import { readText, parseOptionalNumber } from "./form-values.js";
import { validateSeasons } from "./validators.js";

export type FormItemResult =
    | { ok: true; item: MediaItem }
    | { ok: false; field: string; message: string };

const CATEGORIES: readonly Category[] = [
    "Фантастика",
    "Трилер",
    "Драма",
    "Бойовик",
    "Комедія",
    "Фентезі"
];

function isModelCategory(value: string): value is Category {
    return CATEGORIES.some((category) => category === value);
}

function failure(field: string, message: string): FormItemResult {
    return { ok: false, field, message };
}

export function formDataToItem(
    data: FormData,
    existingItem?: MediaItem
): FormItemResult {
    const code = readText(data, "code");
    const title = readText(data, "title");
    const type = readText(data, "type");
    const imageUrl = readText(data, "imageUrl");
    const imageAlt = readText(data, "imageAlt");
    const categoryValue = readText(data, "category");
    const releaseYear = parseOptionalNumber(data, "releaseYear");
    const addedAt = readText(data, "addedAt");
    const description = readText(data, "description");

    if (type !== "film" && type !== "series") {
        return failure("type", "Оберіть тип матеріалу: фільм або серіал.");
    }

    if (!isModelCategory(categoryValue)) {
        return failure("category", "Оберіть коректний жанр.");
    }

    if (releaseYear === null || !Number.isInteger(releaseYear)) {
        return failure("releaseYear", "Вкажіть коректний рік виходу.");
    }

    if (!code) {
        return failure("code", "Вкажіть код позиції.");
    }

    if (!title) {
        return failure("title", "Вкажіть назву матеріалу.");
    }

    if (!imageUrl) {
        return failure("imageUrl", "Вкажіть посилання на зображення.");
    }

    if (!addedAt) {
        return failure("addedAt", "Вкажіть дату додавання.");
    }

    if (!description) {
        return failure("description", "Вкажіть опис матеріалу.");
    }

    const baseData = {
        code,
        title,
        imageUrl,
        imageAlt,
        category: categoryValue,
        releaseYear,
        addedAt,
        description,
        inStock: data.get("inStock") === "true",
        watched: data.get("watched") === "true"
    };

    if (type === "film") {
        const duration = parseOptionalNumber(data, "duration");

        if (duration === null || !Number.isInteger(duration)) {
            return failure("duration", "Вкажіть коректну тривалість фільму.");
        }

        const item: Film = {
            ...baseData,
            type: "film",
            duration,
            seasons: []
        };

        return { ok: true, item };
    }

    const seasonCount = parseOptionalNumber(data, "seasonCount");
    const episodesPerSeason = parseOptionalNumber(
        data,
        "episodesPerSeason"
    );

    if (
        seasonCount === null ||
        !Number.isInteger(seasonCount) ||
        seasonCount < 1 ||
        seasonCount > 100
    ) {
        return failure(
            "seasonCount",
            "Кількість сезонів повинна бути від 1 до 100."
        );
    }

    if (
        episodesPerSeason === null ||
        !Number.isInteger(episodesPerSeason) ||
        episodesPerSeason < 1 ||
        episodesPerSeason > 100
    ) {
        return failure(
            "episodesPerSeason",
            "Кількість серій у сезоні повинна бути від 1 до 100."
        );
    }

    const seasons: Season[] = Array.from(
        { length: seasonCount },
        (_, index) => ({
            season: index + 1,
            year: existingItem?.type === "series"
                ? existingItem.seasons[index]?.year ?? releaseYear
                : releaseYear,
            episodes: episodesPerSeason
        })
    );

    const seasonsError = validateSeasons(type, seasons);

    if (seasonsError) {
        return failure("seasonCount", seasonsError);
    }

    const item: Series = {
        ...baseData,
        type: "series",
        duration: null,
        seasons
    };

    return { ok: true, item };
}
