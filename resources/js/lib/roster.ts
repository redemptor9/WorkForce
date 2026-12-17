import { daysBetween } from '@/lib/format';
import type {
    Employee,
    Roster,
    RosterDay,
    Shift,
    ShiftCode,
    ShiftType,
} from '@/types';

export type Severity = 'block' | 'warn' | 'info';

export type RuleIssue = {
    shiftId: string | null;
    employeeId: number | null;
    date: string | null;
    severity: Severity;
    rule: string;
    message: string;
};

export type Slot = 'day-nurse' | 'night-nurse' | 'day-hca' | 'night-hca';

export type CoverageCell = {
    date: string;
    slot: Slot;
    required: number;
    assigned: number;
};

export const slotLabels: Record<Slot, string> = {
    'day-nurse': 'Nurses · day',
    'night-nurse': 'Nurses · night',
    'day-hca': 'HCAs · day',
    'night-hca': 'HCAs · night',
};

export function typeMap(types: ShiftType[]): Record<ShiftCode, ShiftType> {
    return Object.fromEntries(types.map((t) => [t.code, t])) as Record<
        ShiftCode,
        ShiftType
    >;
}

function slotFor(type: ShiftType, employee: Employee | undefined): Slot | null {
    if (type.kind === 'oncall') {
        return null;
    }

    const group = employee?.group ?? 'nurse';

    return `${type.kind === 'night' ? 'night' : 'day'}-${group}` as Slot;
}

/** Staff needed per slot, driven by the census forecast and template ratios. */
export function requirementsFor(day: RosterDay, roster: Roster) {
    const { rules } = roster;

    return {
        'day-nurse': Math.ceil(day.census / rules.dayRatio),
        'night-nurse': Math.ceil(day.census / rules.nightRatio),
        'day-hca': rules.hcaPerShift,
        'night-hca': rules.hcaPerShift,
    } satisfies Record<Slot, number>;
}

export function coverage(
    roster: Roster,
    shifts: Shift[],
    employees: Employee[],
    types: ShiftType[],
): CoverageCell[] {
    const byId = new Map(employees.map((e) => [e.id, e]));
    const t = typeMap(types);
    const cells: CoverageCell[] = [];

    for (const day of roster.days) {
        const req = requirementsFor(day, roster);
        const assigned: Record<Slot, number> = {
            'day-nurse': 0,
            'night-nurse': 0,
            'day-hca': 0,
            'night-hca': 0,
        };

        for (const s of shifts) {
            if (s.date !== day.date || s.employeeId === null) {
                continue;
            }

            const slot = slotFor(t[s.type], byId.get(s.employeeId));

            if (slot) {
                assigned[slot] += 1;
            }
        }

        for (const slot of Object.keys(req) as Slot[]) {
            cells.push({
                date: day.date,
                slot,
                required: req[slot],
                assigned: assigned[slot],
            });
        }
    }

    return cells;
}

export function shiftCost(
    shift: Shift,
    employee: Employee | undefined,
    roster: Roster,
    types: ShiftType[],
): number {
    if (!employee) {
        return 0;
    }

    const type = typeMap(types)[shift.type];
    const day = roster.days.find((d) => d.date === shift.date);
    let premium = 1;

    if (type.kind === 'night') {
        premium = roster.rules.nightPremium;
    }

    if (day?.isWeekend) {
        premium = Math.max(premium, roster.rules.weekendPremium);
    }

    return Math.round(type.hours * employee.rate * premium);
}

export function totalCost(
    roster: Roster,
    shifts: Shift[],
    employees: Employee[],
    types: ShiftType[],
): number {
    const byId = new Map(employees.map((e) => [e.id, e]));

    return shifts.reduce(
        (sum, s) =>
            sum +
            shiftCost(
                s,
                s.employeeId ? byId.get(s.employeeId) : undefined,
                roster,
                types,
            ),
        0,
    );
}

export function hoursByEmployee(
    shifts: Shift[],
    types: ShiftType[],
): Map<number, number> {
    const t = typeMap(types);
    const result = new Map<number, number>();

    for (const s of shifts) {
        if (s.employeeId === null) {
            continue;
        }

        result.set(
            s.employeeId,
            (result.get(s.employeeId) ?? 0) + t[s.type].hours,
        );
    }

    return result;
}

/**
 * Checks the roster against the layered rules (country pack, healthcare
 * template, site policy). "block" issues stop the roster from publishing.
 */
export function checkRules(
    roster: Roster,
    shifts: Shift[],
    employees: Employee[],
    types: ShiftType[],
): RuleIssue[] {
    const issues: RuleIssue[] = [];
    const t = typeMap(types);
    const { rules } = roster;
    const byEmployee = new Map<number, Shift[]>();

    for (const s of shifts) {
        if (s.employeeId === null) {
            continue;
        }

        byEmployee.set(s.employeeId, [
            ...(byEmployee.get(s.employeeId) ?? []),
            s,
        ]);
    }

    for (const employee of employees) {
        const own = (byEmployee.get(employee.id) ?? []).sort((a, b) =>
            a.date.localeCompare(b.date),
        );
        let nightsInRow = 0;
        let lastNightDate: string | null = null;

        own.forEach((s, i) => {
            const type = t[s.type];

            // Double booking.
            if (own.some((o, j) => j !== i && o.date === s.date)) {
                issues.push({
                    shiftId: s.id,
                    employeeId: employee.id,
                    date: s.date,
                    severity: 'block',
                    rule: 'One shift per day',
                    message: `${employee.name} has two shifts on this day.`,
                });
            }

            // Rest after a night shift.
            const prev = own[i - 1];

            if (
                prev &&
                t[prev.type].kind === 'night' &&
                daysBetween(prev.date, s.date) === 1 &&
                type.kind === 'day'
            ) {
                issues.push({
                    shiftId: s.id,
                    employeeId: employee.id,
                    date: s.date,
                    severity: 'block',
                    rule: `${rules.minRestHours} h rest between shifts`,
                    message: `${employee.name} would start at ${type.start} straight after a night shift (0 h rest).`,
                });
            }

            // Consecutive nights.
            if (type.kind === 'night') {
                nightsInRow =
                    lastNightDate && daysBetween(lastNightDate, s.date) === 1
                        ? nightsInRow + 1
                        : 1;
                lastNightDate = s.date;

                if (nightsInRow > rules.maxConsecutiveNights) {
                    issues.push({
                        shiftId: s.id,
                        employeeId: employee.id,
                        date: s.date,
                        severity: 'warn',
                        rule: `Max ${rules.maxConsecutiveNights} nights in a row`,
                        message: `Night ${nightsInRow} in a row for ${employee.name}. Fatigue risk.`,
                    });
                }
            }

            // Licences and certifications.
            for (const cert of employee.certifications) {
                const left = daysBetween(s.date, cert.expires);

                if (left < 0) {
                    issues.push({
                        shiftId: s.id,
                        employeeId: employee.id,
                        date: s.date,
                        severity: 'block',
                        rule: 'Valid licence required',
                        message: `${employee.name}'s ${cert.name} expired before this shift.`,
                    });
                }
            }

            // Absences.
            const absence = roster.absences.find(
                (a) => a.employeeId === employee.id && a.date === s.date,
            );

            if (absence) {
                issues.push({
                    shiftId: s.id,
                    employeeId: employee.id,
                    date: s.date,
                    severity: 'block',
                    rule: 'No shifts during leave',
                    message: `${employee.name} is on ${absence.kind.toLowerCase()} this day.`,
                });
            }
        });

        const total = own.reduce((sum, s) => sum + t[s.type].hours, 0);

        if (total > rules.maxWeeklyHours) {
            issues.push({
                shiftId: null,
                employeeId: employee.id,
                date: null,
                severity: 'warn',
                rule: `Max ${rules.maxWeeklyHours} h a week`,
                message: `${employee.name} is rostered ${total} h this week.`,
            });
        }

        for (const cert of employee.certifications) {
            const left = daysBetween(roster.days[0].date, cert.expires);

            if (left >= 0 && left <= 21) {
                issues.push({
                    shiftId: null,
                    employeeId: employee.id,
                    date: null,
                    severity: 'info',
                    rule: 'Licence renewal',
                    message: `${employee.name}'s ${cert.name} expires in ${left} days.`,
                });
            }
        }
    }

    return issues;
}

export const shiftStyles: Record<ShiftCode, string> = {
    D: 'bg-chart-1/10 text-chart-1 ring-chart-1/25 dark:bg-chart-1/20',
    E: 'bg-chart-2/10 text-chart-2 ring-chart-2/25 dark:bg-chart-2/20',
    N: 'bg-chart-4/10 text-chart-4 ring-chart-4/25 dark:bg-chart-4/20',
    C: 'bg-chart-3/12 text-chart-3 ring-chart-3/25 dark:bg-chart-3/20',
};

export type Candidate = {
    employee: Employee;
    score: number;
    reasons: string[];
    cost: number;
};

/**
 * Ranks who could fill a slot: same skill group, free that day, not on
 * leave, and no blocking rule broken. Rested, lower-hour and cheaper staff
 * rank first. This mirrors the "self-healing cover" engine.
 */
export function candidatesFor(
    date: string,
    slot: Slot,
    roster: Roster,
    shifts: Shift[],
    employees: Employee[],
    types: ShiftType[],
): Candidate[] {
    const [kind, group] = slot.split('-') as [
        'day' | 'night',
        Employee['group'],
    ];
    const code: ShiftCode = kind === 'night' ? 'N' : 'D';
    const hours = hoursByEmployee(shifts, types);
    const type = typeMap(types)[code];
    const result: Candidate[] = [];

    for (const employee of employees) {
        if (employee.group !== group) {
            continue;
        }

        if (
            shifts.some((s) => s.employeeId === employee.id && s.date === date)
        ) {
            continue;
        }

        const trial: Shift = {
            id: `trial-${employee.id}`,
            employeeId: employee.id,
            date,
            type: code,
            status: 'draft',
        };
        // Compare this person's issues with and without the trial shift, so
        // a shift that breaks rest before *another* shift is caught too.
        const own = (list: Shift[]) =>
            checkRules(roster, list, [employee], types).filter(
                (i) => i.severity !== 'info',
            );
        const before = own(shifts);
        const withTrial = own([...shifts, trial]);
        const blocks = (list: RuleIssue[]) =>
            list.filter((i) => i.severity === 'block').length;

        if (blocks(withTrial) > blocks(before)) {
            continue;
        }

        const issues = withTrial.slice(before.length);

        const current = hours.get(employee.id) ?? 0;
        const after = current + type.hours;
        const overtime =
            employee.contractHours > 0
                ? Math.max(0, after - employee.contractHours)
                : 0;
        const cost = shiftCost(trial, employee, roster, types);
        const reasons: string[] = [];
        let score = 100;

        reasons.push('Licence valid');
        reasons.push(`${current} h this week`);

        if (overtime > 0) {
            score -= Math.min(30, overtime * 3);
            reasons.push(`+${overtime} h overtime`);
        } else {
            reasons.push('No overtime');
        }

        if (employee.type === 'Agency') {
            score -= 15;
            reasons.push('Agency rate');
        }

        if (issues.length > 0) {
            score -= 20;
            reasons.push(issues[0].rule);
        }

        score -= Math.round(current / 6);

        result.push({ employee, score: Math.max(1, score), reasons, cost });
    }

    return result.sort((a, b) => b.score - a.score || a.cost - b.cost);
}

export function gapsFor(cells: CoverageCell[]) {
    return cells.filter((c) => c.assigned < c.required);
}
