import { Head } from '@inertiajs/react';
import { Paperclip, Plus, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/workforce/page-header';
import { Person } from '@/components/workforce/person';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import {
    addDays,
    daysBetween,
    formatDate,
    formatRange,
    parseDate,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { leave as leaveRoute } from '@/routes';
import type { Employee, LeaveData, LeaveRequest } from '@/types';

type Props = {
    employees: Employee[];
    leave: LeaveData;
};

function datesIn(start: string, end: string): string[] {
    const out: string[] = [];

    for (let d = start; d <= end; d = addDays(d, 1)) {
        out.push(d);
    }

    return out;
}

const statusTone = {
    pending: 'warning',
    approved: 'success',
    declined: 'muted',
} as const;

export default function Leave({ employees, leave }: Props) {
    const { isSelfService, can } = useWorkspace();
    const [requests, setRequests] = useState<LeaveRequest[]>(leave.requests);

    const setStatus = (id: number, status: LeaveRequest['status']) =>
        setRequests((rs) =>
            rs.map((r) => (r.id === id ? { ...r, status } : r)),
        );

    return (
        <>
            <Head title="Leave" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={isSelfService ? 'My leave' : 'Leave'}
                    description={
                        isSelfService
                            ? 'Balances update as leave accrues each month.'
                            : 'See the effect on cover before you approve.'
                    }
                    actions={
                        isSelfService ? (
                            <RequestLeave
                                leave={leave}
                                onSubmit={(r) =>
                                    setRequests((rs) => [r, ...rs])
                                }
                            />
                        ) : undefined
                    }
                />

                {isSelfService ? (
                    <>
                        <Balances leave={leave} />
                        <RequestList
                            requests={requests}
                            employees={employees}
                            leave={leave}
                            canApprove={false}
                            onStatus={setStatus}
                        />
                    </>
                ) : (
                    <Tabs defaultValue="requests" className="gap-4">
                        <TabsList>
                            <TabsTrigger value="requests">Requests</TabsTrigger>
                            <TabsTrigger value="calendar">
                                Team calendar
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="requests">
                            <RequestList
                                requests={requests}
                                employees={employees}
                                leave={leave}
                                canApprove={can('leave.approve')}
                                onStatus={setStatus}
                            />
                        </TabsContent>
                        <TabsContent value="calendar">
                            <TeamCalendar
                                requests={requests}
                                employees={employees}
                                leave={leave}
                            />
                        </TabsContent>
                    </Tabs>
                )}
            </div>
        </>
    );
}

/** Nurses not on approved leave on a date, optionally counting one more request. */
function available(
    date: string,
    requests: LeaveRequest[],
    nurses: Set<number>,
    extra?: LeaveRequest,
) {
    const off = new Set(
        requests
            .filter(
                (r) =>
                    (r.status === 'approved' || r.id === extra?.id) &&
                    nurses.has(r.employeeId) &&
                    r.start <= date &&
                    r.end >= date,
            )
            .map((r) => r.employeeId),
    );

    return nurses.size - off.size;
}

function RequestList({
    requests,
    employees,
    leave,
    canApprove,
    onStatus,
}: {
    requests: LeaveRequest[];
    employees: Employee[];
    leave: LeaveData;
    canApprove: boolean;
    onStatus: (id: number, status: LeaveRequest['status']) => void;
}) {
    const byId = new Map(employees.map((e) => [e.id, e]));
    const nurses = useMemo(
        () =>
            new Set(
                employees.filter((e) => e.group === 'nurse').map((e) => e.id),
            ),
        [employees],
    );
    const sorted = [...requests].sort(
        (a, b) =>
            Number(b.status === 'pending') - Number(a.status === 'pending') ||
            a.start.localeCompare(b.start),
    );

    if (sorted.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">No leave requests.</p>
        );
    }

    // Leave intelligence: approve in the order requests arrived while cover
    // holds; anything that would breach the minimum is suggested for delay.
    const plan = {
        approve: [] as LeaveRequest[],
        delay: [] as { r: LeaveRequest; date: string; count: number }[],
    };
    let simulated = [...requests];

    for (const r of [...requests]
        .filter((x) => x.status === 'pending' && nurses.has(x.employeeId))
        .sort((a, b) => a.submitted.localeCompare(b.submitted))) {
        const breach = datesIn(r.start, r.end)
            .map((d) => ({
                date: d,
                count: available(d, simulated, nurses, r),
            }))
            .find((x) => x.count < leave.minimumCover);

        if (breach) {
            plan.delay.push({ r, ...breach });
        } else {
            plan.approve.push(r);
            simulated = simulated.map((x) =>
                x.id === r.id ? { ...x, status: 'approved' } : x,
            );
        }
    }

    const name = (id: number) => byId.get(id)?.name.split(' ')[0];

    return (
        <div className="flex flex-col gap-3">
            {canApprove && plan.delay.length > 0 && (
                <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <div className="flex items-start gap-3">
                        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                        <div className="text-sm">
                            <div className="font-medium">
                                Suggested order:{' '}
                                {plan.approve.length > 0 &&
                                    `approve ${plan.approve.map((r) => name(r.employeeId)).join(', ')}; `}
                                delay{' '}
                                {plan.delay
                                    .map((d) => name(d.r.employeeId))
                                    .join(', ')}
                            </div>
                            <div className="mt-1 text-muted-foreground">
                                {plan.delay.map((d) => (
                                    <span key={d.r.id}>
                                        Approving {name(d.r.employeeId)} as well
                                        leaves {d.count} of {nurses.size} nurses
                                        on{' '}
                                        {formatDate(d.date, {
                                            weekday: 'short',
                                            day: 'numeric',
                                            month: 'short',
                                        })}
                                        , below the minimum of{' '}
                                        {leave.minimumCover}.{' '}
                                    </span>
                                ))}
                                Requests are ranked by the date they were sent.
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2 ps-7">
                        <Button
                            size="sm"
                            onClick={() => {
                                plan.approve.forEach((r) =>
                                    onStatus(r.id, 'approved'),
                                );
                                toast.success(
                                    `Approved ${plan.approve.map((r) => name(r.employeeId)).join(', ')}`,
                                    {
                                        description: `${plan.delay.map((d) => name(d.r.employeeId)).join(', ')} stays pending. Suggest other dates or book agency cover first.`,
                                    },
                                );
                            }}
                        >
                            Apply suggestion
                        </Button>
                    </div>
                </div>
            )}
            {sorted.map((r) => {
                const e = byId.get(r.employeeId);
                const type = leave.types.find((t) => t.code === r.type);
                const dates = datesIn(r.start, r.end);
                const impact = dates.map((d) => ({
                    date: d,
                    count: available(d, requests, nurses, r),
                    holiday: leave.holidays.find((h) => h.date === d),
                }));
                const breaches = impact.filter(
                    (i) => i.count < leave.minimumCover,
                );
                const isNurse = nurses.has(r.employeeId);

                return (
                    <Card key={r.id} size="sm">
                        <CardContent className="flex flex-col gap-3">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                {e && (
                                    <Person
                                        employee={e}
                                        detail={`${type?.name} · ${formatRange(r.start, r.end)} · ${r.days} working day${r.days > 1 ? 's' : ''}`}
                                    />
                                )}
                                <div className="flex items-center gap-2">
                                    <StatusBadge tone={statusTone[r.status]}>
                                        {r.status === 'pending'
                                            ? `Waiting · ${r.approvers.join(' → ')}`
                                            : r.status === 'approved'
                                              ? 'Approved'
                                              : 'Declined'}
                                    </StatusBadge>
                                </div>
                            </div>

                            {(r.reason || r.attachment) && (
                                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                    {r.reason && <span>“{r.reason}”</span>}
                                    {r.attachment && (
                                        <span className="inline-flex items-center gap-1">
                                            <Paperclip className="size-3.5" />
                                            {r.attachment}
                                        </span>
                                    )}
                                </div>
                            )}

                            {r.status === 'pending' &&
                                canApprove &&
                                isNurse && (
                                    <div className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3">
                                        <div className="text-xs font-medium text-muted-foreground">
                                            Nurses available if approved
                                            (minimum {leave.minimumCover})
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {impact.map((i) => (
                                                <div
                                                    key={i.date}
                                                    className={cn(
                                                        'flex min-w-16 flex-col items-center rounded-md px-2 py-1 text-xs',
                                                        i.count <
                                                            leave.minimumCover
                                                            ? 'bg-destructive/10 text-destructive'
                                                            : 'bg-success/10 text-success',
                                                    )}
                                                    title={i.holiday?.name}
                                                >
                                                    <span>
                                                        {formatDate(i.date, {
                                                            weekday: 'short',
                                                            day: 'numeric',
                                                        })}
                                                        {i.holiday && ' ★'}
                                                    </span>
                                                    <span className="font-semibold tabular-nums">
                                                        {i.count}/{nurses.size}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        {breaches.length > 0 && (
                                            <p className="flex items-start gap-1.5 text-sm">
                                                <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                                                <span>
                                                    Approving drops the ward
                                                    below minimum on{' '}
                                                    {breaches
                                                        .map((b) =>
                                                            formatDate(b.date),
                                                        )
                                                        .join(', ')}
                                                    . Suggest delaying this one
                                                    or booking agency cover
                                                    first.
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                )}

                            {r.status === 'pending' && canApprove && (
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant={
                                            breaches.length
                                                ? 'outline'
                                                : 'default'
                                        }
                                        onClick={() => {
                                            onStatus(r.id, 'approved');
                                            toast.success(
                                                `${e?.name.split(' ')[0]}’s leave approved`,
                                                {
                                                    description:
                                                        breaches.length > 0
                                                            ? 'Approved below minimum cover. Logged as an override.'
                                                            : 'Balance updated and the roster blocks those dates.',
                                                },
                                            );
                                        }}
                                    >
                                        {breaches.length
                                            ? 'Approve anyway'
                                            : 'Approve'}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            onStatus(r.id, 'declined');
                                            toast(
                                                `${e?.name.split(' ')[0]}’s request declined`,
                                                {
                                                    description:
                                                        'They get a message with your reason and suggested dates.',
                                                },
                                            );
                                        }}
                                    >
                                        Decline
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}

function TeamCalendar({
    requests,
    employees,
    leave,
}: {
    requests: LeaveRequest[];
    employees: Employee[];
    leave: LeaveData;
}) {
    const { today } = useWorkspace();
    const start = addDays(today, -((parseDate(today).getDay() + 6) % 7));
    const days = datesIn(start, addDays(start, 27));
    const nurses = new Set(
        employees.filter((e) => e.group === 'nurse').map((e) => e.id),
    );
    const colour = (code: string) =>
        ({
            'chart-1': 'bg-chart-1/70',
            'chart-2': 'bg-chart-2/70',
            'chart-3': 'bg-chart-3/80',
            'chart-4': 'bg-chart-4/70',
            'chart-5': 'bg-chart-5/70',
        })[leave.types.find((t) => t.code === code)?.color ?? 'chart-1'];

    return (
        <Card className="py-0">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] border-collapse text-xs">
                    <thead>
                        <tr>
                            <th className="sticky start-0 z-10 w-44 bg-card px-3 py-2 text-start font-medium text-muted-foreground">
                                {formatDate(start, { month: 'long' })}
                            </th>
                            {days.map((d) => {
                                const holiday = leave.holidays.find(
                                    (h) => h.date === d,
                                );
                                const dow = parseDate(d).getDay();

                                return (
                                    <th
                                        key={d}
                                        title={holiday?.name}
                                        className={cn(
                                            'w-8 py-2 text-center font-normal text-muted-foreground',
                                            (dow === 0 || dow === 6) &&
                                                'bg-muted/40',
                                            holiday &&
                                                'bg-chart-3/15 text-foreground',
                                            d === today && 'text-primary',
                                        )}
                                    >
                                        <div>
                                            {parseDate(d).toLocaleDateString(
                                                'en-GB',
                                                { weekday: 'narrow' },
                                            )}
                                        </div>
                                        <div className="font-medium tabular-nums">
                                            {parseDate(d).getDate()}
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((e) => (
                            <tr key={e.id} className="border-t">
                                <td className="sticky start-0 z-10 truncate bg-card px-3 py-1.5 text-sm">
                                    {e.name}
                                </td>
                                {days.map((d) => {
                                    const r = requests.find(
                                        (x) =>
                                            x.employeeId === e.id &&
                                            x.status !== 'declined' &&
                                            x.start <= d &&
                                            x.end >= d,
                                    );

                                    return (
                                        <td key={d} className="p-0.5">
                                            {r && (
                                                <div
                                                    className={cn(
                                                        'h-5 rounded-sm',
                                                        colour(r.type),
                                                        r.status ===
                                                            'pending' &&
                                                            'opacity-40 outline-1 outline-current outline-dashed',
                                                    )}
                                                    title={`${e.name}: ${leave.types.find((t) => t.code === r.type)?.name} (${r.status})`}
                                                />
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="border-t bg-muted/30">
                            <td className="sticky start-0 bg-muted/30 px-3 py-1.5 text-muted-foreground">
                                Nurses available
                            </td>
                            {days.map((d) => {
                                const n = available(d, requests, nurses);

                                return (
                                    <td
                                        key={d}
                                        className={cn(
                                            'text-center font-medium tabular-nums',
                                            n < leave.minimumCover
                                                ? 'text-destructive'
                                                : 'text-muted-foreground',
                                        )}
                                    >
                                        {n}
                                    </td>
                                );
                            })}
                        </tr>
                    </tfoot>
                </table>
            </div>
            <div className="flex flex-wrap gap-4 border-t px-4 py-3 text-xs text-muted-foreground">
                {leave.types.slice(0, 4).map((t) => (
                    <span key={t.code} className="flex items-center gap-1.5">
                        <span
                            className={cn('size-3 rounded-sm', colour(t.code))}
                        />
                        {t.name}
                    </span>
                ))}
                <span>Faded: waiting for approval</span>
                <span>Shaded: public holiday</span>
            </div>
        </Card>
    );
}

function Balances({ leave }: { leave: LeaveData }) {
    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {leave.balances.map((b) => {
                const t = leave.types.find((x) => x.code === b.type);
                const left = b.accrued + b.carryOver - b.taken;

                return (
                    <Card key={b.type} size="sm">
                        <CardHeader>
                            <CardDescription>{t?.name}</CardDescription>
                            <CardTitle className="text-2xl tabular-nums">
                                {left.toFixed(1)}
                                <span className="text-sm font-normal text-muted-foreground">
                                    {' '}
                                    days left
                                </span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2 text-xs text-muted-foreground">
                            <Progress
                                value={
                                    (left / (b.entitled + b.carryOver)) * 100
                                }
                                aria-label={`${t?.name} leave left`}
                            />
                            <span>
                                {b.taken} taken · {b.pending} pending
                                {b.carryOver > 0 &&
                                    ` · ${b.carryOver} carried over`}
                                {b.expires &&
                                    `, use by ${formatDate(b.expires, { day: 'numeric', month: 'short' })}`}
                            </span>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}

function RequestLeave({
    leave,
    onSubmit,
}: {
    leave: LeaveData;
    onSubmit: (r: LeaveRequest) => void;
}) {
    const { today } = useWorkspace();
    const [open, setOpen] = useState(false);
    const [type, setType] = useState('annual');
    const [start, setStart] = useState(addDays(today, 14));
    const [end, setEnd] = useState(addDays(today, 15));
    const [reason, setReason] = useState('');
    const days = Math.max(0, daysBetween(start, end) + 1);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button />}>
                <Plus />
                Request leave
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Request leave</DialogTitle>
                    <DialogDescription>
                        Your team lead sees the cover impact before approving.
                    </DialogDescription>
                </DialogHeader>
                <FieldGroup>
                    <Field>
                        <FieldLabel>Type</FieldLabel>
                        <Select
                            value={type}
                            items={leave.types.map((t) => ({
                                value: t.code,
                                label: t.name,
                            }))}
                            onValueChange={(v) => v && setType(v)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {leave.types.map((t) => (
                                    <SelectItem key={t.code} value={t.code}>
                                        {t.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field>
                            <FieldLabel htmlFor="leave-start">From</FieldLabel>
                            <Input
                                id="leave-start"
                                type="date"
                                value={start}
                                onChange={(e) => setStart(e.target.value)}
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="leave-end">To</FieldLabel>
                            <Input
                                id="leave-end"
                                type="date"
                                value={end}
                                min={start}
                                onChange={(e) => setEnd(e.target.value)}
                            />
                        </Field>
                    </div>
                    <Field>
                        <FieldLabel htmlFor="leave-reason">
                            Note (optional)
                        </FieldLabel>
                        <Textarea
                            id="leave-reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />
                        <FieldDescription>
                            Sick leave over 2 days needs a note. You can upload
                            it later from your phone.
                        </FieldDescription>
                    </Field>
                </FieldGroup>
                <DialogFooter>
                    <Button
                        disabled={days === 0}
                        onClick={() => {
                            onSubmit({
                                id: Date.now(),
                                employeeId: 1,
                                type,
                                start,
                                end,
                                days,
                                status: 'pending',
                                reason: reason || null,
                                submitted: today,
                                attachment: null,
                                approvers: ['Team lead'],
                            });
                            setOpen(false);
                            toast.success('Request sent', {
                                description: `${days} day${days > 1 ? 's' : ''}. You will get a WhatsApp message when it is decided.`,
                            });
                        }}
                    >
                        Send request · {days} day{days === 1 ? '' : 's'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

Leave.layout = {
    breadcrumbs: [{ title: 'Leave', href: leaveRoute() }],
};
