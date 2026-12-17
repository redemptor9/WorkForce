/**
 * Commission engine for per-service pay (salons, barbers, spas, car wash).
 * Every amount is worked out from the recorded sale, so a void reverses it.
 */

export type ServiceItem = {
    id: number;
    name: string;
    category: string;
    price: number;
    minutes: number;
    productCost: number;
};

export type SalonStaff = {
    id: number;
    name: string;
    level: string;
    pay: 'commission' | 'base' | 'chair';
    monthToDate: number;
};

export type CommissionRule = {
    id: number;
    appliesTo: string;
    type: 'percent' | 'flat' | 'net';
    rate: number;
    summary: string;
};

export type CommissionSettings = {
    tier: { target: number; bonusRate: number };
    productRate: number;
    rebookBonus: number;
    dailyMinimum: number;
    chairRent: number;
    assistantShare: number;
};

export type SaleLine = {
    serviceId: number;
    staffId: number;
    assistantId: number | null;
};

export type Sale = {
    id: number;
    time: string;
    customer: string;
    lines: SaleLine[];
    discount: number;
    tip: number;
    products: number;
    payment: 'Cash' | 'M-Pesa' | 'Card';
    rebooked: boolean;
    status: 'paid' | 'voided';
};

export type Engine = {
    catalogue: ServiceItem[];
    rules: CommissionRule[];
    settings: CommissionSettings;
    staff: SalonStaff[];
};

export type Earning = { staffId: number; amount: number; why: string };

export function saleTotal(sale: Sale, catalogue: ServiceItem[]) {
    const services = sale.lines.reduce(
        (s, l) => s + (catalogue.find((c) => c.id === l.serviceId)?.price ?? 0),
        0,
    );

    return {
        services,
        total: services - sale.discount + sale.products + sale.tip,
    };
}

/** Commission earned on one sale, line by line, with the reason for each. */
export function earningsFor(sale: Sale, engine: Engine): Earning[] {
    if (sale.status === 'voided') {
        return [];
    }

    const { catalogue, rules, settings, staff } = engine;
    const { services } = saleTotal(sale, catalogue);
    const out: Earning[] = [];

    for (const line of sale.lines) {
        const item = catalogue.find((c) => c.id === line.serviceId);
        const person = staff.find((s) => s.id === line.staffId);

        if (!item || !person) {
            continue;
        }

        const share = services ? item.price / services : 0;
        const charged = item.price - sale.discount * share;

        if (person.pay === 'chair') {
            out.push({
                staffId: person.id,
                amount: charged,
                why: `${item.name}: keeps takings, pays chair rent`,
            });
            continue;
        }

        const rule = rules.find((r) => r.appliesTo === item.category);
        let amount = 0;
        let why = `${item.name}: no rule`;

        if (rule?.type === 'percent') {
            amount = (charged * rule.rate) / 100;
            why = `${item.name}: ${rule.rate}% of ${Math.round(charged)}`;
        } else if (rule?.type === 'net') {
            amount = ((charged - item.productCost) * rule.rate) / 100;
            why = `${item.name}: ${rule.rate}% after product cost`;
        } else if (rule?.type === 'flat') {
            amount = rule.rate;
            why = `${item.name}: flat ${rule.rate}`;
        }

        if (
            rule &&
            rule.type !== 'flat' &&
            person.monthToDate >= settings.tier.target
        ) {
            amount += (charged * settings.tier.bonusRate) / 100;
            why += `, +${settings.tier.bonusRate}% over target`;
        }

        if (line.assistantId) {
            const assistant = amount * (settings.assistantShare / 100);
            out.push({
                staffId: line.assistantId,
                amount: assistant,
                why: `${item.name}: ${settings.assistantShare}% split`,
            });
            amount -= assistant;
            why += `, ${100 - settings.assistantShare}% split`;
        }

        out.push({ staffId: person.id, amount, why });
    }

    const lead = sale.lines[0]?.staffId;

    if (lead && sale.products > 0) {
        out.push({
            staffId: lead,
            amount: (sale.products * settings.productRate) / 100,
            why: `Products: ${settings.productRate}%`,
        });
    }

    if (lead && sale.rebooked) {
        out.push({
            staffId: lead,
            amount: settings.rebookBonus,
            why: 'Rebooked client',
        });
    }

    return out;
}
