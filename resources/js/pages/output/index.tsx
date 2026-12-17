import { Head } from '@inertiajs/react';
import { Activity, ClipboardCheck, FileCheck2, HeartPulse } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';
import {
    Card,
    CardAction,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/workforce/page-header';
import { Person } from '@/components/workforce/person';
import { StatCard } from '@/components/workforce/stat-card';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { output as outputRoute } from '@/routes';
import type { Employee, OutputData } from '@/types';

type Props = { employees: Employee[]; output: OutputData };

const chartConfig = {
    chppd: { label: 'Per unit', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export default function Output({ employees, output }: Props) {
    const { t } = useWorkspace();
    const { days, people, targetChppd } = output;
    const patientDays = days.reduce((s, d) => s + d.patients, 0);
    const careHours = days.reduce((s, d) => s + d.careHours, 0);
    const tasks = days.reduce((s, d) => s + d.tasks, 0);
    const chppd = careHours / patientDays;
    const notesOnTime =
        people.reduce((s, p) => s + p.notesOnTime, 0) / people.length;

    const chartData = days.map((d) => ({
        day: d.label,
        chppd: Number((d.careHours / d.patients).toFixed(1)),
    }));

    const rows = people
        .map((p) => ({
            ...p,
            employee: employees.find((e) => e.id === p.employeeId),
            perShift: p.tasks / p.shifts,
        }))
        .filter((r) => r.employee)
        .sort((a, b) => b.perShift - a.perShift);
    const maxPerShift = Math.max(...rows.map((r) => r.perShift));

    return (
        <>
            <Head title="Output" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader title="Output" description={output.period} />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label={t('Care hours per patient')}
                        value={chppd.toFixed(1)}
                        hint={`target ${targetChppd.toFixed(1)}`}
                        icon={HeartPulse}
                        tone={chppd >= targetChppd ? 'good' : 'warn'}
                    />
                    <StatCard
                        label={t('Patient days')}
                        value={patientDays}
                        icon={Activity}
                    />
                    <StatCard
                        label={t('Care tasks')}
                        value={tasks.toLocaleString()}
                        hint={`${Math.round(tasks / days.length)} a day`}
                        icon={ClipboardCheck}
                    />
                    <StatCard
                        label="Notes on time"
                        value={`${Math.round(notesOnTime)}%`}
                        icon={FileCheck2}
                        tone={notesOnTime >= 95 ? 'good' : 'warn'}
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>
                            {t('Care hours per patient, by day')}
                        </CardTitle>
                        <CardAction className="text-xs text-muted-foreground">
                            Dashed line is the target
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer
                            config={chartConfig}
                            className="aspect-auto h-56 w-full"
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
                                    domain={[0, 9]}
                                />
                                <ChartTooltip
                                    cursor={{
                                        fill: 'var(--muted)',
                                        opacity: 0.5,
                                    }}
                                    content={<ChartTooltipContent />}
                                />
                                <ReferenceLine
                                    y={targetChppd}
                                    stroke="var(--muted-foreground)"
                                    strokeDasharray="4 4"
                                />
                                <Bar
                                    dataKey="chppd"
                                    fill="var(--color-chppd)"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={36}
                                />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card className="gap-0 py-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-4">Staff</TableHead>
                                <TableHead className="text-end">
                                    Shifts
                                </TableHead>
                                <TableHead className="text-end">
                                    {t('Patients')}
                                </TableHead>
                                <TableHead className="w-56">
                                    Tasks per shift
                                </TableHead>
                                <TableHead>Notes on time</TableHead>
                                <TableHead className="pe-4 text-end">
                                    Incidents
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((r) => (
                                <TableRow key={r.employeeId}>
                                    <TableCell className="ps-4">
                                        <Person employee={r.employee!} />
                                    </TableCell>
                                    <TableCell className="text-end tabular-nums">
                                        {r.shifts}
                                    </TableCell>
                                    <TableCell className="text-end tabular-nums">
                                        {r.patients}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                                <div
                                                    className="h-full rounded-full bg-chart-1"
                                                    style={{
                                                        width: `${(r.perShift / maxPerShift) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="w-8 text-end text-sm tabular-nums">
                                                {Math.round(r.perShift)}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            tone={
                                                r.notesOnTime >= 95
                                                    ? 'success'
                                                    : r.notesOnTime >= 90
                                                      ? 'muted'
                                                      : 'warning'
                                            }
                                        >
                                            {r.notesOnTime}%
                                        </StatusBadge>
                                    </TableCell>
                                    <TableCell className="pe-4 text-end tabular-nums">
                                        {r.incidents > 0 ? (
                                            <StatusBadge tone="danger">
                                                {r.incidents}
                                            </StatusBadge>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                0
                                            </span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </>
    );
}

Output.layout = {
    breadcrumbs: [{ title: 'Output', href: outputRoute() }],
};
