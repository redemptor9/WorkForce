import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarDays,
    CircleDollarSign,
    Clock,
    Inbox,
    ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import { Progress } from '@/components/ui/progress';
import { AttendanceStatus } from '@/components/workforce/attendance-status';
import { InsightCard } from '@/components/workforce/insight-card';
import { PageHeader } from '@/components/workforce/page-header';
import { Person } from '@/components/workforce/person';
import { SelfServiceHome } from '@/components/workforce/self-service-home';
import { StatCard } from '@/components/workforce/stat-card';
import { useWorkspace } from '@/hooks/use-workspace';
import { compactMoney, formatDate, formatRange, money } from '@/lib/format';
import { coverage, slotLabels, totalCost } from '@/lib/roster';
import { cn } from '@/lib/utils';
import {
    attendance as attendanceRoute,
    dashboard,
    leave as leaveRoute,
    schedule,
} from '@/routes';
import type {
    AttendanceRow,
    Employee,
    Insight,
    LeaveData,
    Roster,
    SelfService,
    ShiftType,
} from '@/types';

type Props = {
    employees: Employee[];
    shiftTypes: ShiftType[];
    roster: Roster;
    attendance: AttendanceRow[];
    insights: Insight[];
    leave: LeaveData;
    self: SelfService | null;
};

export default function Dashboard(props: Props) {
    const { role } = useWorkspace();

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {role.value === 'platform_admin' ? (
                    <PlatformAdminHome />
                ) : props.self ? (
                    <SelfServiceHome {...props} self={props.self} />
                ) : (
                    <ManagerHome {...props} />
                )}
            </div>
        </>
    );
}

function ManagerHome({
    employees,
    shiftTypes,
    roster,
    attendance,
    insights,
    leave,
}: Props) {
    const { team, today, can } = useWorkspace();
    const [done, setDone] = useState<string[]>([]);
    const byId = useMemo(
        () => new Map(employees.map((e) => [e.id, e])),
        [employees],
    );

    const cells = coverage(roster, roster.shifts, employees, shiftTypes);
    const todayCells = cells.filter((c) => c.date === today);
    const required = todayCells.reduce((s, c) => s + c.required, 0);
    const assigned = todayCells.reduce(
        (s, c) => s + Math.min(c.assigned, c.required),
        0,
    );
    const gaps = cells.reduce(
        (s, c) => s + Math.max(0, c.required - c.assigned),
        0,
    );
    const cost = totalCost(roster, roster.shifts, employees, shiftTypes);
    const exceptions = attendance.filter((a) =>
        ['late', 'missed', 'flagged'].includes(a.status),
    );
    const pendingLeave = leave.requests.filter((r) => r.status === 'pending');
    const visibleInsights = insights.filter((i) => !done.includes(i.id));

    return (
        <>
            <PageHeader
                title={`${team} today`}
                description={formatDate(today, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                })}
                actions={
                    <Button render={<Link href={schedule()} />}>
                        <CalendarDays />
                        Open this week’s roster
                    </Button>
                }
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                    label="Cover today"
                    value={`${assigned}/${required}`}
                    hint={
                        assigned < required
                            ? `${required - assigned} slot${required - assigned > 1 ? 's' : ''} short of ratio`
                            : 'All ratios met'
                    }
                    tone={assigned < required ? 'warn' : 'good'}
                    icon={ShieldCheck}
                />
                <StatCard
                    label="Open shifts this week"
                    value={gaps}
                    hint="Uncovered against forecast demand"
                    tone={gaps > 0 ? 'warn' : 'good'}
                    icon={AlertTriangle}
                />
                <StatCard
                    label="Labour cost this week"
                    value={compactMoney(cost)}
                    hint={`${Math.round((cost / roster.budget) * 100)}% of ${compactMoney(roster.budget)} budget`}
                    tone={cost > roster.budget ? 'bad' : 'default'}
                    icon={CircleDollarSign}
                >
                    <Progress
                        value={Math.min(100, (cost / roster.budget) * 100)}
                        className="mt-1"
                        aria-label="Labour cost against budget"
                    />
                </StatCard>
                <StatCard
                    label="Clock-in exceptions"
                    value={exceptions.length}
                    hint={`${pendingLeave.length} leave requests waiting`}
                    tone={exceptions.length > 0 ? 'warn' : 'good'}
                    icon={Clock}
                />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <section className="flex min-w-0 flex-col gap-3 xl:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-medium">Suggested next actions</h2>
                        <Badge variant="outline">AI mode: suggest</Badge>
                    </div>
                    {visibleInsights.length === 0 ? (
                        <Empty className="border">
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <Inbox />
                                </EmptyMedia>
                                <EmptyTitle>
                                    {can('schedule.edit')
                                        ? 'All caught up'
                                        : 'Suggestions are for managers'}
                                </EmptyTitle>
                                <EmptyDescription>
                                    {can('schedule.edit')
                                        ? 'New suggestions appear when cover, fatigue or leave needs a decision.'
                                        : 'Your role can review data but not act on suggestions.'}
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {visibleInsights.map((insight) => (
                                <InsightCard
                                    key={insight.id}
                                    insight={insight}
                                    employees={employees}
                                    onDone={(id) => setDone((d) => [...d, id])}
                                />
                            ))}
                        </div>
                    )}
                </section>

                <div className="flex flex-col gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Live attendance</CardTitle>
                            <CardDescription>
                                Today’s clock-ins against the roster
                            </CardDescription>
                            <CardAction>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    render={<Link href={attendanceRoute()} />}
                                >
                                    View all
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            {attendance.length === 0 && (
                                <p className="text-sm text-muted-foreground">
                                    Nobody is rostered today.
                                </p>
                            )}
                            {attendance.slice(0, 7).map((row) => {
                                const e = byId.get(row.employeeId);

                                return e ? (
                                    <div
                                        key={row.employeeId}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <Person
                                            employee={e}
                                            detail={row.shift}
                                        />
                                        <AttendanceStatus row={row} />
                                    </div>
                                ) : null;
                            })}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Waiting for you</CardTitle>
                            <CardDescription>
                                Leave requests in your approval chain
                            </CardDescription>
                            <CardAction>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    render={<Link href={leaveRoute()} />}
                                >
                                    Review
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            {pendingLeave.map((r) => {
                                const e = byId.get(r.employeeId);
                                const type = leave.types.find(
                                    (t) => t.code === r.type,
                                );

                                return e ? (
                                    <Person
                                        key={r.id}
                                        employee={e}
                                        detail={`${type?.name} · ${formatRange(r.start, r.end)}`}
                                    />
                                ) : null;
                            })}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Cover this week</CardTitle>
                    <CardDescription>
                        Scheduled against staff needed from the census forecast
                        and nurse-to-patient ratios
                    </CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-sm">
                        <thead>
                            <tr className="text-xs text-muted-foreground">
                                <th className="py-1.5 text-start font-normal">
                                    Forecast census
                                </th>
                                {roster.days.map((d) => (
                                    <th
                                        key={d.date}
                                        className={cn(
                                            'py-1.5 text-center font-normal',
                                            d.isToday &&
                                                'font-medium text-foreground',
                                        )}
                                    >
                                        {d.label} {d.dayOfMonth.split(' ')[0]}
                                        <div className="tabular-nums">
                                            {d.census} pts
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {(
                                Object.keys(
                                    slotLabels,
                                ) as (keyof typeof slotLabels)[]
                            ).map((slot) => (
                                <tr key={slot}>
                                    <td className="py-1 pe-3 whitespace-nowrap text-muted-foreground">
                                        {slotLabels[slot]}
                                    </td>
                                    {roster.days.map((d) => {
                                        const c = cells.find(
                                            (x) =>
                                                x.date === d.date &&
                                                x.slot === slot,
                                        )!;
                                        const short = c.required - c.assigned;

                                        return (
                                            <td key={d.date} className="p-0.5">
                                                <div
                                                    className={cn(
                                                        'rounded-md py-1.5 text-center text-xs font-medium tabular-nums',
                                                        short > 0
                                                            ? 'bg-destructive/10 text-destructive'
                                                            : short < 0
                                                              ? 'bg-info/10 text-info'
                                                              : 'bg-success/10 text-success',
                                                    )}
                                                    title={`${c.assigned} scheduled, ${c.required} needed`}
                                                >
                                                    {c.assigned}/{c.required}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p className="mt-3 text-xs text-muted-foreground">
                        Red is short, green is met, blue is over. Week cost so
                        far {money(cost)}.
                    </p>
                </CardContent>
            </Card>
        </>
    );
}

function PlatformAdminHome() {
    return (
        <>
            <PageHeader
                title="Platform console"
                description="Tenants, billing and industry templates."
            />
            <Empty className="border">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <ShieldCheck />
                    </EmptyMedia>
                    <EmptyTitle>No access to employee data</EmptyTitle>
                    <EmptyDescription>
                        Platform admins can only open a tenant’s rosters, time
                        or leave through a logged support grant. The tenant
                        console comes in a later milestone.
                    </EmptyDescription>
                </EmptyHeader>
            </Empty>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
