export function readText(data, name) {
    const value = data.get(name);
    return typeof value === "string" ? value.trim() : "";
}
export function parseOptionalNumber(data, name) {
    const value = readText(data, name);
    if (value === "") {
        return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}
//# sourceMappingURL=form-values.js.map