export function createOKFId() {
    return `okf_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
export function slugify(label) {
    return label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}
