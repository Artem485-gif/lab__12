export function readText(data: FormData, name: string): string {
    const value = data.get(name);

    return typeof value === "string" ? value.trim() : "";
}

export function parseOptionalNumber(
    data: FormData,
    name: string
): number | null {
    const value = readText(data, name);

    if (value === "") {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
}