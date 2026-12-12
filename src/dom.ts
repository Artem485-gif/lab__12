export function requireElement<T extends Element>(
    selector: string,
    type: new () => T,
    root: ParentNode = document
): T {
    const element = root.querySelector(selector);

    if (!element) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }

    if (!(element instanceof type)) {
        throw new Error(
            `Елемент ${selector} має неправильний тип. Очікувався: ${type.name}`
        );
    }

    return element;
}