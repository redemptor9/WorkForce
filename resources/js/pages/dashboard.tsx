import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CalendarDays,
    CircleDollarSign,
    Clock,
    ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, CartesianGrid, BarChart, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import { AttendanceStatus } from '@/components/workforce/attendance-status';
import { InsightCard } from '@/components/workforce/insight-card';
import { PageHeader } from '@/components/workforce/page-header';
import { PersonAvatar } from '@/components/workforce/person';
import { SelfServiceHome } from '@/components/workforce/self-service-home';
import { StatCard } from '@/components/workforce/stat-card';
import { useWorkspace } from '@/hooks/use-workspace';
import { compactMoney, formatDate, formatRange } from '@/lib/format';
import { coverage, totalCost } from '@/lib/roster';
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
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-8">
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

const chartConfig = {
    needed: { label: 'Needed', color: 'var(--chart-needed)' },
    scheduled: { label: 'Scheduled', color: 'var(--chart-1)' },
} satisfies ChartConfig;

function ManagerHome({
    employees,
    shiftTypes,
    roster,
    attendance,
    insights,
    leave,
}: Props) {
    const { team, today } = useWorkspace();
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
    const costPct = Math.round((cost / roster.budget) * 100);
    const exceptions = attendance.filter((a) =>
        ['late', 'missed', 'flagged'].includes(a.status),
    );
    const pendingLeave = leave.requests.filter((r) => r.status === 'pending');
    const visibleInsights = insights.filter((i) => !done.includes(i.id));

    const chartData = roster.days.map((d) => {
        const day = cells.filter((c) => c.date === d.date);

        return {
            day: d.label,
            scheduled: day.reduce((s, c) => s + c.assigned, 0),
            needed: day.reduce((s, c) => s + c.required, 0),
        };
    });

    return (
        <>
            <PageHeader
                title={team.split(' · ')[0]}
                description={formatDate(today, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                })}
                actions={
                    <Button render={<Link href={schedule()} />}>
                        <CalendarDays />
                        Open roster
                    </Button>
                }
            />

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    label="Cover today"
                    value={`${assigned}/${required}`}
                    hint={
                        assigned < required
                            ? `${required - assigned} short`
                            : 'Full'
                    }
                    tone={assigned < required ? 'warn' : 'good'}
                    icon={ShieldCheck}
                />
                <StatCard
                    label="Open shifts"
                    value={gaps}
                    hint="this week"
                    tone={gaps > 0 ? 'warn' : 'good'}
                    icon={AlertTriangle}
                />
                <StatCard
                    label="Labour cost"
                    value={compactMoney(cost)}
                    hint={`${costPct}%`}
                    tone={cost > roster.budget ? 'bad' : 'default'}
                    icon={CircleDollarSign}
                >
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${Math.min(100, costPct)}%` }}
                        />
                    </div>
                </StatCard>
                <StatCard
                    label="Clock-in issues"
                    value={exceptions.length}
                    hint="today"
                    tone={exceptions.length > 0 ? 'bad' : 'good'}
                    icon={Clock}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle>Cover this week</CardTitle>
                        <CardAction className="text-xs text-muted-foreground">
                            {roster.weekLabel}
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer
                            config={chartConfig}
                            className="aspect-auto h-60 w-full"
                        >
                            <BarChart
                                data={chartData}
                                margin={{ left: -20, right: 8, top: 8 }}
                            >
                                <CartesianGrid
                                    vertical={false}
                                    strokeDasharray="3 3"
                                />
                                <XAxis
                                    dataKey="day"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    allowDecimals={false}
                                />
                                <ChartTooltip
                                    cursor={{
                                        fill: 'var(--muted)',
                                        opacity: 0.5,
                                    }}
                                    content={<ChartTooltipContent />}
                                />
                                <ChartLegend content={<ChartLegendContent />} />
                                <Bar
                                    dataKey="needed"
                                    fill="var(--color-needed)"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={22}
                                />
                                <Bar
                                    dataKey="scheduled"
                                    fill="var(--color-scheduled)"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={22}
                                />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>On shift now</CardTitle>
                        <CardAction>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="All attendance"
                                render={<Link href={attendanceRoute()} />}
                            >
                                <ArrowRight className="rtl:rotate-180" />
                            </Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2.5">
                        {attendance
                            .filter((a) => a.status !== 'upcoming')
                            .map((row) => {
                                const e = byId.get(row.employeeId);

                                return e ? (
                                    <div
                                        key={row.employeeId}
                                        className="flex items-center gap-2.5"
                                    >
                                        <PersonAvatar
                                            employee={e}
                                            className="size-7"
                                        />
                                        <span className="flex-1 truncate text-sm">
                                            {e.name}
                                        </span>
                                        <AttendanceStatus row={row} />
                                    </div>
                                ) : null;
                            })}
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle>Needs your attention</CardTitle>
                        <CardAction className="text-xs text-muted-foreground">
                            {visibleInsights.length} suggestions
                        </CardAction>
                    </CardHeader>
                    <CardContent className="-mx-2 flex flex-col">
                        {visibleInsights.length === 0 ? (
                            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                                All clear.
                            </p>
                        ) : (
                            visibleInsights.map((insight) => (
                                <InsightCard
                                    key={insight.id}
                                    insight={insight}
                                    employees={employees}
                                    onDone={(id) => setDone((d) => [...d, id])}
                                />
                            ))
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Leave to approve</CardTitle>
                        <CardAction>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="All leave"
                                render={<Link href={leaveRoute()} />}
                            >
                                <ArrowRight className="rtl:rotate-180" />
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
                                <div
                                    key={r.id}
                                    className="flex items-center gap-2.5"
                                >
                                    <PersonAvatar
                                        employee={e}
                                        className="size-7"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm">
                                            {e.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {type?.name} ·{' '}
                                            {formatRange(r.start, r.end)}
                                        </div>
                                    </div>
                                </div>
                            ) : null;
                        })}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function PlatformAdminHome() {
    return (
        <>
            <PageHeader title="Platform console" />
            <Empty className="border">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <ShieldCheck />
                    </EmptyMedia>
                    <EmptyTitle>No access to employee data</EmptyTitle>
                    <EmptyDescription>
                        Needs a logged support grant from the tenant.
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
