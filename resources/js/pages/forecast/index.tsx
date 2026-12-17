import { Head } from '@inertiajs/react';
import { Check, Sparkles, Target, TrendingUp, UserPlus } from 'lucide-react';
import { useState } from 'react';
import {
    Area,
    CartesianGrid,
    ComposedChart,
    Line,
    XAxis,
    YAxis,
} from 'recharts';
import { toast } from 'sonner';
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/workforce/page-header';
import { StatCard } from '@/components/workforce/stat-card';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { compactMoney, formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import { forecast as forecastRoute } from '@/routes';
import type { ForecastData } from '@/types';

const chartConfig = {
    forecast: { label: 'Forecast', color: 'var(--chart-1)' },
    range: { label: 'Likely range', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const fatigueTone = {
    Low: 'success',
    Medium: 'warning',
    High: 'danger',
} as const;

export default function Forecast({ forecast }: { forecast: ForecastData }) {
    const { t, can } = useWorkspace();
    const [chosen, setChosen] = useState<string | null>(null);
    const gaps = forecast.days.reduce(
        (s, d) => s + Math.max(0, d.needed - d.scheduled),
        0,
    );
    const peak = forecast.days.reduce((a, b) =>
        b.forecast > a.forecast ? b : a,
    );
    const data = forecast.days.map((d) => ({
        day: d.label,
        forecast: d.forecast,
        range: [d.low, d.high],
    }));

    return (
        <>
            <Head title="Forecast" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Demand forecast"
                    description={forecast.week}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        label={t('Peak patients')}
                        value={peak.forecast}
                        hint={formatDate(peak.date, {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                        })}
                        icon={TrendingUp}
                    />
                    <StatCard
                        label="Shifts still needed"
                        value={gaps}
                        icon={UserPlus}
                        tone={gaps > 0 ? 'warn' : 'good'}
                    />
                    <StatCard
                        label="Forecast accuracy"
                        value={`${forecast.accuracy}%`}
                        hint="last 8 weeks"
                        icon={Target}
                        tone="good"
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('Patients per day')}</CardTitle>
                        <CardAction className="text-xs text-muted-foreground">
                            From {forecast.signals.join(', ')}
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer
                            config={chartConfig}
                            className="aspect-auto h-60 w-full"
                        >
                            <ComposedChart
                                data={data}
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
                                    domain={[15, 40]}
                                />
                                <ChartTooltip
                                    content={<ChartTooltipContent />}
                                />
                                <ChartLegend content={<ChartLegendContent />} />
                                <Area
                                    dataKey="range"
                                    fill="var(--color-range)"
                                    fillOpacity={0.12}
                                    stroke="none"
                                    isAnimationActive={false}
                                />
                                <Line
                                    dataKey="forecast"
                                    stroke="var(--color-forecast)"
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                    isAnimationActive={false}
                                />
                            </ComposedChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card className="gap-0 py-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-4">Day</TableHead>
                                <TableHead className="text-end">
                                    {t('Patients')}
                                </TableHead>
                                <TableHead className="text-end">
                                    {t('Nurses needed')}
                                </TableHead>
                                <TableHead className="text-end">
                                    Scheduled
                                </TableHead>
                                <TableHead className="pe-4">Why</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {forecast.days.map((d) => {
                                const gap = d.needed - d.scheduled;

                                return (
                                    <TableRow key={d.date}>
                                        <TableCell className="ps-4">
                                            {formatDate(d.date, {
                                                weekday: 'short',
                                                day: 'numeric',
                                                month: 'short',
                                            })}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {d.forecast}
                                            <span className="ms-1 text-xs text-muted-foreground">
                                                {d.low}–{d.high}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {d.needed}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {gap > 0 ? (
                                                <StatusBadge tone="danger">
                                                    {d.scheduled} · {gap} short
                                                </StatusBadge>
                                            ) : (
                                                d.scheduled
                                            )}
                                        </TableCell>
                                        <TableCell className="pe-4 text-muted-foreground">
                                            {d.drivers.join(' · ') || '–'}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Card>

                <section className="flex flex-col gap-3">
                    <h2 className="flex items-center gap-2 font-medium">
                        <Sparkles className="size-4 text-primary" aria-hidden />
                        Ways to cover the gap
                    </h2>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        {forecast.options.map((o) => (
                            <Card
                                key={o.id}
                                className={cn(
                                    o.recommended && 'ring-2 ring-primary',
                                )}
                            >
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        {o.name}
                                        {o.recommended && (
                                            <StatusBadge tone="success">
                                                Best balance
                                            </StatusBadge>
                                        )}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-4">
                                    <p className="text-sm text-muted-foreground">
                                        {t(o.summary)}
                                    </p>
                                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                        <dt className="text-muted-foreground">
                                            Cost
                                        </dt>
                                        <dd className="text-end tabular-nums">
                                            {compactMoney(o.cost)}
                                        </dd>
                                        <dt className="text-muted-foreground">
                                            Gaps
                                        </dt>
                                        <dd className="text-end tabular-nums">
                                            {o.gaps}
                                        </dd>
                                        <dt className="text-muted-foreground">
                                            Overtime
                                        </dt>
                                        <dd className="text-end tabular-nums">
                                            {o.overtime} h
                                        </dd>
                                        <dt className="text-muted-foreground">
                                            Fatigue
                                        </dt>
                                        <dd className="text-end">
                                            <StatusBadge
                                                tone={fatigueTone[o.fatigue]}
                                            >
                                                {o.fatigue}
                                            </StatusBadge>
                                        </dd>
                                    </dl>
                                    {can('schedule.edit') && (
                                        <Button
                                            variant={
                                                chosen === o.id
                                                    ? 'secondary'
                                                    : o.recommended
                                                      ? 'default'
                                                      : 'outline'
                                            }
                                            disabled={chosen !== null}
                                            onClick={() => {
                                                setChosen(o.id);
                                                toast.success(
                                                    'Draft shifts added to next week',
                                                    {
                                                        description:
                                                            'Review them on the roster before publishing.',
                                                    },
                                                );
                                            }}
                                        >
                                            {chosen === o.id ? (
                                                <>
                                                    <Check />
                                                    Applied
                                                </>
                                            ) : (
                                                'Apply to roster'
                                            )}
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}

Forecast.layout = {
    breadcrumbs: [{ title: 'Forecast', href: forecastRoute() }],
};
