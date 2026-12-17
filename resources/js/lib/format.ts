const number = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 });

export function money(value: number): string {
    return `KES ${number.format(value)}`;
}

export function compactMoney(value: number): string {
    if (Math.abs(value) >= 1_000_000) {
        return `KES ${(value / 1_000_000).toFixed(1)}M`;
    }

    if (Math.abs(value) >= 1000) {
        return `KES ${(value / 1000).toFixed(value >= 100000 ? 0 : 1)}k`;
    }

    return money(value);
}

export function hours(value: number): string {
    return `${Number.isInteger(value) ? value : value.toFixed(1)} h`;
}

export function parseDate(date: string): Date {
    const [y, m, d] = date.split('-').map(Number);

    return new Date(y, m - 1, d);
}

export function formatDate(
    date: string,
    options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' },
): string {
    return parseDate(date).toLocaleDateString('en-GB', options);
}

export function formatRange(start: string, end: string): string {
    if (start === end) {
        return formatDate(start, {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
        });
    }

    return `${formatDate(start)} – ${formatDate(end)}`;
}

export function addDays(date: string, days: number): string {
    const d = parseDate(date);
    d.setDate(d.getDate() + days);

    return toIso(d);
}

export function toIso(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');

    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function daysBetween(a: string, b: string): number {
    return Math.round(
        (parseDate(b).getTime() - parseDate(a).getTime()) / 86_400_000,
    );
}

export function initials(name: string): string {
    return name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}
