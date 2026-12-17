/**
 * The demo is written in healthcare terms. The server sends a map from those
 * terms to the current industry's; this applies it to text on the page.
 * Keys wrapped in slashes only match whole words.
 */
export function translate(text: string, vocabulary: Record<string, string>) {
    let out = text;

    for (const [from, to] of Object.entries(vocabulary)) {
        if (from.startsWith('/') && from.endsWith('/')) {
            const word = from
                .slice(1, -1)
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            out = out.replace(new RegExp(`\\b${word}\\b`, 'gu'), to);
        } else {
            out = out.split(from).join(to);
        }
    }

    return out;
}
