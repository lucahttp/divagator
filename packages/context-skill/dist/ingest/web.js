import { createOKFId } from '@divagator/okf-types';
export async function ingestWeb(url) {
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Divagator/1.0)' },
    });
    if (!res.ok)
        throw new Error(`Failed to fetch ${url}: ${res.status}`);
    const html = await res.text();
    const text = extractText(html);
    const title = extractTitle(html) ?? url;
    return {
        id: createOKFId(),
        type: 'web',
        title,
        content: text,
        url,
        metadata: {
            created: new Date().toISOString(),
            source: 'web',
            tags: [],
        },
        concepts: [],
        relations: [],
    };
}
function extractTitle(html) {
    const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    return m?.[1]?.trim() ?? null;
}
function smartTruncate(text, maxChars = 15000) {
    if (text.length <= maxChars)
        return text;
    const cut = text.slice(0, maxChars);
    const lastBreak = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '), cut.lastIndexOf('\n'));
    return lastBreak > maxChars * 0.5 ? cut.slice(0, lastBreak + 1) : cut;
}
function extractText(html) {
    return smartTruncate(html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim());
}
//# sourceMappingURL=web.js.map