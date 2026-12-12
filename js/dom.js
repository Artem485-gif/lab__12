export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!element) {
        throw new Error(`Не знайдено обов'язковий елемент: ${selector}`);
    }
    if (!(element instanceof type)) {
        throw new Error(`Елемент ${selector} має неправильний тип. Очікувався: ${type.name}`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map