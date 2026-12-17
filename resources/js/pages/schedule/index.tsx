import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Move,
    Plus,
    Send,
    ShieldAlert,
    Sparkles,
    Wand2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { PageHeader } from '@/components/workforce/page-header';
import { Person } from '@/components/workforce/person';
import { CoverDialog } from '@/components/workforce/schedule/cover-dialog';
import { PublishDialog } from '@/components/workforce/schedule/publish-dialog';
import { ShiftSheet } from '@/components/workforce/schedule/shift-sheet';
import { useWorkspace } from '@/hooks/use-workspace';
import { compactMoney, hours as fmtHours, money } from '@/lib/format';
import {
    candidatesFor,
    checkRules,
    coverage,
    gapsFor,
    hoursByEmployee,
    shiftStyles,
    slotLabels,
    totalCost,
    typeMap,
} from '@/lib/roster';
import type { RuleIssue, Slot } from '@/lib/roster';
import { cn } from '@/lib/utils';
import { schedule } from '@/routes';
import type { Employee, Insight, Roster, Shift, ShiftType } from '@/types';

type Props = {
    employees: Employee[];
    shiftTypes: ShiftType[];
    roster: Roster;
    insights: Insight[];
    selfId: number | null;
};

const groups: { key: Employee['group']; label: string }[] = [
    { key: 'nurse', label: 'Nurses and clinical officers' },
    { key: 'hca', label: 'Healthcare assistants' },
];

export default function Schedule({
    employees,
    shiftTypes,
    roster,
    selfId,
}: Props) {
    const { can, role, isSelfService } = useWorkspace();
    const editable = can('schedule.edit');
    const [shifts, setShifts] = useState<Shift[]>(roster.shifts);
    const [selected, setSelected] = useState<string | null>(null);
    const [cover, setCover] = useState<{ date: string; slot: Slot } | null>(
        null,
    );
    const [publishOpen, setPublishOpen] = useState(false);
    const [dragOver, setDragOver] = useState<string | null>(null);

    const types = typeMap(shiftTypes);
    const byId = useMemo(
        () => new Map(employees.map((e) => [e.id, e])),
        [employees],
    );
    const issues = useMemo(
        () => checkRules(roster, shifts, employees, shiftTypes),
        [roster, shifts, employees, shiftTypes],
    );
    const cells = coverage(roster, shifts, employees, shiftTypes);
    const gaps = gapsFor(cells);
    const cost = totalCost(roster, shifts, employees, shiftTypes);
    const hours = hoursByEmployee(shifts, shiftTypes);
    const drafts = shifts.filter((s) => s.status === 'draft').length;
    const blocks = issues.filter((i) => i.severity === 'block');
    const warns = issues.filter((i) => i.severity === 'warn');
    const visibleEmployees =
        role.value === 'contractor'
            ? employees.filter((e) => e.id === selfId)
            : employees;

    // Fatigue and rule flags are private: peers never see each other's.
    const issuesFor = (shiftId: string) =>
        issues.filter(
            (i) =>
                i.shiftId === shiftId &&
                (!isSelfService || i.employeeId === selfId),
        );

    const moveShift = (shiftId: string, employeeId: number, date: string) => {
        setShifts((current) => {
            const moving = current.find((s) => s.id === shiftId);
            const occupant = current.find(
                (s) => s.employeeId === employeeId && s.date === date,
            );

            if (!moving || moving.id === occupant?.id) {
                return current;
            }

            return current.map((s) => {
                if (s.id === moving.id) {
                    return { ...s, employeeId, date, status: 'draft' };
                }

                // Dropping onto a filled cell swaps the two shifts.
                if (occupant && s.id === occupant.id) {
                    return {
                        ...s,
                        employeeId: moving.employeeId,
                        date: moving.date,
                        status: 'draft',
                    };
                }

                return s;
            });
        });
    };

    const addShift = (employeeId: number, date: string, type: Shift['type']) =>
        setShifts((s) => [
            ...s,
            {
                id: `new-${employeeId}-${date}-${Date.now()}`,
                employeeId,
                date,
                type,
                status: 'draft',
            },
        ]);

    const fillGap = (date: string, slot: Slot, employeeId: number) =>
        addShift(employeeId, date, slot.startsWith('night') ? 'N' : 'D');

    const autoSchedule = () => {
        const started = performance.now();
        let next = [...shifts];
        let filled = 0;
        const open = gapsFor(coverage(roster, next, employees, shiftTypes));
        const total = open.reduce((s, c) => s + c.required - c.assigned, 0);

        for (const gap of open) {
            for (let n = gap.assigned; n < gap.required; n++) {
                const best = candidatesFor(
                    gap.date,
                    gap.slot,
                    roster,
                    next,
                    employees,
                    shiftTypes,
                )[0];

                if (!best) {
                    break;
                }

                next = [
                    ...next,
                    {
                        id: `auto-${best.employee.id}-${gap.date}`,
                        employeeId: best.employee.id,
                        date: gap.date,
                        type: gap.slot.startsWith('night') ? 'N' : 'D',
                        status: 'draft',
                    },
                ];
                filled++;
            }
        }

        setShifts(next);
        toast.success(
            `Filled ${filled} of ${total} open slots in ${Math.max(1, Math.round(performance.now() - started))} ms`,
            {
                description:
                    filled < total
                        ? 'The rest have no qualified, rested staff left. Offer them as open shifts or to the agency.'
                        : 'Every assignment respects rest, licence and leave rules. Review the drafts, then publish.',
            },
        );
    };

    const selectedShift = shifts.find((s) => s.id === selected) ?? null;

    return (
        <>
            <Head title="Schedule" />
            <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
                <PageHeader
                    title={isSelfService ? 'My shifts' : 'Ward 4B roster'}
                    description={
                        <span className="inline-flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Previous week"
                                onClick={() =>
                                    toast('Only this week is in the demo data')
                                }
                            >
                                <ChevronLeft className="rtl:rotate-180" />
                            </Button>
                            {roster.weekLabel}
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Next week"
                                onClick={() =>
                                    toast('Only this week is in the demo data')
                                }
                            >
                                <ChevronRight className="rtl:rotate-180" />
                            </Button>
                        </span>
                    }
                    actions={
                        editable ? (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={autoSchedule}
                                >
                                    <Wand2 />
                                    Auto-fill gaps
                                </Button>
                                <Button onClick={() => setPublishOpen(true)}>
                                    <Send />
                                    Publish
                                    {drafts > 0 && (
                                        <Badge
                                            variant="secondary"
                                            className="ms-1"
                                        >
                                            {drafts}
                                        </Badge>
                                    )}
                                </Button>
                            </>
                        ) : (
                            <Badge variant="outline">Read-only</Badge>
                        )
                    }
                />

                {!isSelfService && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Card size="sm">
                            <CardContent className="flex flex-col gap-2">
                                <div className="flex items-center justify-between text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        <CircleDollarSign className="size-4" />
                                        Labour cost (live)
                                    </span>
                                    <span className="tabular-nums">
                                        {Math.round(
                                            (cost / roster.budget) * 100,
                                        )}
                                        %
                                    </span>
                                </div>
                                <div className="text-lg font-semibold tabular-nums">
                                    {money(cost)}
                                    <span className="text-sm font-normal text-muted-foreground">
                                        {' '}
                                        / {compactMoney(roster.budget)}
                                    </span>
                                </div>
                                <Progress
                                    value={Math.min(
                                        100,
                                        (cost / roster.budget) * 100,
                                    )}
                                    aria-label="Labour cost against budget"
                                    className={cn(
                                        cost > roster.budget &&
                                            '[&_[data-slot=progress-indicator]]:bg-destructive',
                                    )}
                                />
                            </CardContent>
                        </Card>
                        <Card size="sm">
                            <CardContent className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <AlertTriangle className="size-4" />
                                    Uncovered against forecast
                                </div>
                                <div className="text-lg font-semibold tabular-nums">
                                    {gaps.reduce(
                                        (s, c) => s + c.required - c.assigned,
                                        0,
                                    )}{' '}
                                    slots
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Ratios 1:{roster.rules.dayRatio} days, 1:
                                    {roster.rules.nightRatio} nights
                                </div>
                            </CardContent>
                        </Card>
                        <Card size="sm">
                            <CardContent className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <ShieldAlert className="size-4" />
                                    Rule checks
                                </div>
                                <div className="text-lg font-semibold tabular-nums">
                                    {blocks.length} blocking · {warns.length}{' '}
                                    warnings
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Blocking issues stop the roster publishing
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                <Card className="py-0">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] table-fixed border-collapse text-sm">
                            <colgroup>
                                <col className="w-56" />
                                {roster.days.map((d) => (
                                    <col key={d.date} />
                                ))}
                            </colgroup>
                            <thead className="bg-muted/40">
                                <tr>
                                    <th className="sticky start-0 z-10 bg-muted/40 px-3 py-2 text-start text-xs font-medium text-muted-foreground backdrop-blur">
                                        Staff
                                    </th>
                                    {roster.days.map((d) => (
                                        <th
                                            key={d.date}
                                            className={cn(
                                                'px-1 py-2 text-center text-xs font-medium',
                                                d.isToday
                                                    ? 'text-primary'
                                                    : 'text-muted-foreground',
                                            )}
                                        >
                                            <div>
                                                {d.label} {d.dayOfMonth}
                                            </div>
                                            <div className="font-normal tabular-nums">
                                                {d.census} patients
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            {groups.map((group) => {
                                const rows = visibleEmployees.filter(
                                    (e) => e.group === group.key,
                                );

                                if (rows.length === 0) {
                                    return null;
                                }

                                return (
                                    <tbody key={group.key}>
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="border-t bg-muted/20 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                                            >
                                                {group.label}
                                            </td>
                                        </tr>
                                        {rows.map((e) => {
                                            const h = hours.get(e.id) ?? 0;
                                            const over =
                                                e.contractHours > 0 &&
                                                h > e.contractHours;
                                            const isSelf = e.id === selfId;

                                            return (
                                                <tr
                                                    key={e.id}
                                                    className={cn(
                                                        'border-t',
                                                        isSelf &&
                                                            'bg-primary/5',
                                                    )}
                                                >
                                                    <td className="sticky start-0 z-10 bg-card px-3 py-1.5">
                                                        <Person
                                                            employee={e}
                                                            detail={
                                                                editable ? (
                                                                    <span
                                                                        className={cn(
                                                                            over &&
                                                                                'text-warning-foreground dark:text-warning',
                                                                        )}
                                                                    >
                                                                        {
                                                                            e.grade
                                                                        }{' '}
                                                                        ·{' '}
                                                                        {fmtHours(
                                                                            h,
                                                                        )}
                                                                        {e.contractHours >
                                                                            0 &&
                                                                            ` / ${e.contractHours}`}
                                                                    </span>
                                                                ) : (
                                                                    e.grade
                                                                )
                                                            }
                                                        />
                                                    </td>
                                                    {roster.days.map((d) => {
                                                        const shift =
                                                            shifts.find(
                                                                (s) =>
                                                                    s.employeeId ===
                                                                        e.id &&
                                                                    s.date ===
                                                                        d.date,
                                                            );
                                                        const absence =
                                                            roster.absences.find(
                                                                (a) =>
                                                                    a.employeeId ===
                                                                        e.id &&
                                                                    a.date ===
                                                                        d.date,
                                                            );
                                                        const cellKey = `${e.id}:${d.date}`;

                                                        return (
                                                            <td
                                                                key={d.date}
                                                                className={cn(
                                                                    'h-12 p-1 align-middle',
                                                                    d.isToday &&
                                                                        'bg-primary/[0.03]',
                                                                    dragOver ===
                                                                        cellKey &&
                                                                        'bg-primary/10',
                                                                )}
                                                                onDragOver={(
                                                                    ev,
                                                                ) => {
                                                                    if (
                                                                        !editable
                                                                    ) {
                                                                        return;
                                                                    }

                                                                    ev.preventDefault();
                                                                    setDragOver(
                                                                        cellKey,
                                                                    );
                                                                }}
                                                                onDragLeave={() =>
                                                                    setDragOver(
                                                                        null,
                                                                    )
                                                                }
                                                                onDrop={(
                                                                    ev,
                                                                ) => {
                                                                    ev.preventDefault();
                                                                    setDragOver(
                                                                        null,
                                                                    );
                                                                    const id =
                                                                        ev.dataTransfer.getData(
                                                                            'text/plain',
                                                                        );

                                                                    if (id) {
                                                                        moveShift(
                                                                            id,
                                                                            e.id,
                                                                            d.date,
                                                                        );
                                                                    }
                                                                }}
                                                            >
                                                                {shift ? (
                                                                    <ShiftBlock
                                                                        shift={
                                                                            shift
                                                                        }
                                                                        type={
                                                                            types[
                                                                                shift
                                                                                    .type
                                                                            ]
                                                                        }
                                                                        issues={issuesFor(
                                                                            shift.id,
                                                                        )}
                                                                        draggable={
                                                                            editable
                                                                        }
                                                                        onOpen={() =>
                                                                            setSelected(
                                                                                shift.id,
                                                                            )
                                                                        }
                                                                    />
                                                                ) : absence ? (
                                                                    <div className="flex h-10 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                                                                        {
                                                                            absence.kind
                                                                        }
                                                                    </div>
                                                                ) : editable ? (
                                                                    <AddShift
                                                                        types={
                                                                            shiftTypes
                                                                        }
                                                                        label={`Add shift for ${e.name} on ${d.label} ${d.dayOfMonth}`}
                                                                        onAdd={(
                                                                            t,
                                                                        ) =>
                                                                            addShift(
                                                                                e.id,
                                                                                d.date,
                                                                                t,
                                                                            )
                                                                        }
                                                                    />
                                                                ) : null}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                );
                            })}
                            {!isSelfService && (
                                <tfoot className="bg-muted/30">
                                    <tr className="border-t">
                                        <td
                                            colSpan={8}
                                            className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground"
                                        >
                                            Cover against forecast demand
                                        </td>
                                    </tr>
                                    {(Object.keys(slotLabels) as Slot[]).map(
                                        (slot) => (
                                            <tr key={slot}>
                                                <td className="sticky start-0 bg-muted/30 px-3 py-1 text-xs whitespace-nowrap text-muted-foreground">
                                                    {slotLabels[slot]}
                                                </td>
                                                {roster.days.map((d) => {
                                                    const c = cells.find(
                                                        (x) =>
                                                            x.date === d.date &&
                                                            x.slot === slot,
                                                    )!;
                                                    const short =
                                                        c.required - c.assigned;

                                                    return (
                                                        <td
                                                            key={d.date}
                                                            className="p-1"
                                                        >
                                                            {short > 0 &&
                                                            editable ? (
                                                                <Button
                                                                    variant="outline"
                                                                    size="xs"
                                                                    className="w-full border-dashed border-destructive/40 text-destructive hover:text-destructive"
                                                                    onClick={() =>
                                                                        setCover(
                                                                            {
                                                                                date: d.date,
                                                                                slot,
                                                                            },
                                                                        )
                                                                    }
                                                                >
                                                                    <Sparkles />
                                                                    {short} open
                                                                    · find cover
                                                                </Button>
                                                            ) : (
                                                                <div
                                                                    className={cn(
                                                                        'text-center text-xs tabular-nums',
                                                                        short >
                                                                            0
                                                                            ? 'font-medium text-destructive'
                                                                            : 'text-muted-foreground',
                                                                    )}
                                                                >
                                                                    {c.assigned}
                                                                    /
                                                                    {c.required}
                                                                </div>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ),
                                    )}
                                </tfoot>
                            )}
                        </table>
                    </div>
                </Card>

                <Legend types={shiftTypes} editable={editable} />
            </div>

            <ShiftSheet
                shift={selectedShift}
                employees={employees}
                roster={roster}
                shiftTypes={shiftTypes}
                issues={selectedShift ? issuesFor(selectedShift.id) : []}
                editable={editable}
                isOwn={selectedShift?.employeeId === selfId}
                onClose={() => setSelected(null)}
                onChange={(patch) =>
                    setShifts((all) =>
                        all.map((s) =>
                            s.id === selected
                                ? { ...s, ...patch, status: 'draft' }
                                : s,
                        ),
                    )
                }
                onRemove={() => {
                    setShifts((all) => all.filter((s) => s.id !== selected));
                    setSelected(null);
                }}
            />

            {cover && (
                <CoverDialog
                    open
                    date={cover.date}
                    slot={cover.slot}
                    candidates={candidatesFor(
                        cover.date,
                        cover.slot,
                        roster,
                        shifts,
                        employees,
                        shiftTypes,
                    )}
                    onClose={() => setCover(null)}
                    onAssign={(employeeId) => {
                        fillGap(cover.date, cover.slot, employeeId);
                        toast.success(
                            `${byId.get(employeeId)?.name} assigned`,
                            {
                                description:
                                    'Saved as a draft. They get the offer when you publish.',
                            },
                        );
                        setCover(null);
                    }}
                />
            )}

            <PublishDialog
                open={publishOpen}
                onOpenChange={setPublishOpen}
                drafts={drafts}
                issues={issues}
                staffCount={employees.length}
                onPublish={() => {
                    setShifts((all) =>
                        all.map((s) => ({ ...s, status: 'published' })),
                    );
                    setPublishOpen(false);
                }}
            />
        </>
    );
}

function ShiftBlock({
    shift,
    type,
    issues,
    draggable,
    onOpen,
}: {
    shift: Shift;
    type: ShiftType;
    issues: RuleIssue[];
    draggable: boolean;
    onOpen: () => void;
}) {
    const worst = issues.some((i) => i.severity === 'block')
        ? 'block'
        : issues.some((i) => i.severity === 'warn')
          ? 'warn'
          : null;

    const block = (
        <button
            type="button"
            draggable={draggable}
            onDragStart={(ev) => {
                ev.dataTransfer.setData('text/plain', shift.id);
                ev.dataTransfer.effectAllowed = 'move';
            }}
            onClick={onOpen}
            className={cn(
                'relative flex h-10 w-full flex-col items-start justify-center rounded-md px-2 text-start text-xs ring-1 transition-shadow outline-none ring-inset focus-visible:ring-2 focus-visible:ring-ring',
                shiftStyles[type.code],
                draggable && 'cursor-grab active:cursor-grabbing',
                shift.status === 'draft' &&
                    'border border-dashed border-current',
                worst === 'block' && 'ring-2 ring-destructive',
                worst === 'warn' && 'ring-2 ring-warning',
            )}
            aria-label={`${type.name} shift ${type.start} to ${type.end}${issues.length ? `, ${issues.length} rule issue` : ''}`}
        >
            <span className="font-medium">{type.name}</span>
            <span className="tabular-nums opacity-80">
                {type.start}–{type.end}
            </span>
            {worst && (
                <AlertTriangle
                    className={cn(
                        'absolute end-1.5 top-1.5 size-3.5',
                        worst === 'block'
                            ? 'text-destructive'
                            : 'text-warning-foreground dark:text-warning',
                    )}
                    aria-hidden
                />
            )}
        </button>
    );

    if (!worst) {
        return block;
    }

    return (
        <Tooltip>
            <TooltipTrigger render={block} />
            <TooltipContent className="max-w-64">
                {issues.map((i) => (
                    <div key={i.rule}>{i.message}</div>
                ))}
            </TooltipContent>
        </Tooltip>
    );
}

function AddShift({
    types,
    label,
    onAdd,
}: {
    types: ShiftType[];
    label: string;
    onAdd: (code: Shift['type']) => void;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                render={
                    <button
                        type="button"
                        aria-label={label}
                        className="group flex h-10 w-full items-center justify-center rounded-md text-muted-foreground/0 transition-colors outline-none hover:bg-muted hover:text-muted-foreground focus-visible:bg-muted focus-visible:text-muted-foreground data-popup-open:bg-muted data-popup-open:text-muted-foreground"
                    />
                }
            >
                <Plus className="size-4" />
            </PopoverTrigger>
            <PopoverContent className="w-52 gap-1 p-1.5">
                {types.map((t) => (
                    <button
                        key={t.code}
                        type="button"
                        className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-muted"
                        onClick={() => {
                            onAdd(t.code);
                            setOpen(false);
                        }}
                    >
                        <span>{t.name}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {t.start}–{t.end}
                        </span>
                    </button>
                ))}
            </PopoverContent>
        </Popover>
    );
}

function Legend({
    types,
    editable,
}: {
    types: ShiftType[];
    editable: boolean;
}) {
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {types.map((t) => (
                <span key={t.code} className="flex items-center gap-1.5">
                    <span
                        className={cn(
                            'size-3 rounded-sm ring-1 ring-inset',
                            shiftStyles[t.code],
                        )}
                    />
                    {t.name} {t.start}–{t.end}
                </span>
            ))}
            <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm border border-dashed border-foreground/50" />
                Draft, not yet published
            </span>
            {editable && (
                <span className="flex items-center gap-1.5">
                    <Move className="size-3.5" aria-hidden />
                    Drag a shift to move it, drop on another to swap
                </span>
            )}
        </div>
    );
}

Schedule.layout = {
    breadcrumbs: [{ title: 'Schedule', href: schedule() }],
};
