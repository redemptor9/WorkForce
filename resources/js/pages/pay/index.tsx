import { Head } from '@inertiajs/react';
import { Banknote, Clock, Gift, MoonStar, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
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
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/workforce/page-header';
import { Person, PersonAvatar } from '@/components/workforce/person';
import { StatCard } from '@/components/workforce/stat-card';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { compactMoney, formatDate, money } from '@/lib/format';
import { pay as payRoute } from '@/routes';
import type { Employee, PayData, Timesheet } from '@/types';

type Props = { employees: Employee[]; timesheets: Timesheet[]; pay: PayData };

export default function Pay({ employees, timesheets, pay }: Props) {
    const { can } = useWorkspace();
    const [exported, setExported] = useState(false);
    const { overtime, night, weekend } = pay.multipliers;

    const rows = useMemo(
        () =>
            timesheets
                .map((t) => {
                    const e = employees.find((x) => x.id === t.employeeId);

                    if (!e) {
                        return null;
                    }

                    const base = Math.min(t.worked, t.scheduled) * e.rate;
                    const ot = t.overtime * e.rate * overtime;
                    const premiums =
                        t.nightHours * e.rate * night +
                        t.weekendHours * e.rate * weekend;
                    const incentives = pay.incentives.reduce(
                        (s, plan) =>
                            s +
                            plan.earners
                                .filter(([id]) => id === e.id)
                                .reduce((a, [, amount]) => a + amount, 0),
                        0,
                    );

                    return {
                        employee: e,
                        timesheet: t,
                        base,
                        ot,
                        premiums,
                        incentives,
                        total: base + ot + premiums + incentives,
                    };
                })
                .filter((r) => r !== null),
        [employees, timesheets, pay, overtime, night, weekend],
    );

    const sum = (key: 'base' | 'ot' | 'premiums' | 'incentives' | 'total') =>
        rows.reduce((s, r) => s + r[key], 0);
    const pending = rows.filter((r) => r.timesheet.status === 'pending');

    return (
        <>
            <Head title="Pay & commission" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Pay & commission"
                    description={`${pay.period} · paid ${formatDate(pay.payDate, { weekday: 'short', day: 'numeric', month: 'short' })}`}
                    actions={
                        can('pay.export') && (
                            <Button
                                disabled={exported}
                                onClick={() => {
                                    setExported(true);
                                    toast.success('Sent to payroll', {
                                        description: `${rows.length - pending.length} ready lines. ${pending.length} will follow once approved.`,
                                    });
                                }}
                            >
                                <Upload />
                                {exported
                                    ? 'Sent to payroll'
                                    : 'Send to payroll'}
                            </Button>
                        )
                    }
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Gross pay"
                        value={compactMoney(sum('total'))}
                        hint={`${rows.length} people`}
                        icon={Banknote}
                    />
                    <StatCard
                        label="Overtime"
                        value={compactMoney(sum('ot'))}
                        hint={`${Math.round((sum('ot') / sum('total')) * 100)}% of pay`}
                        icon={Clock}
                        tone={
                            sum('ot') / sum('total') > 0.05 ? 'warn' : 'default'
                        }
                    />
                    <StatCard
                        label="Night & weekend"
                        value={compactMoney(sum('premiums'))}
                        icon={MoonStar}
                    />
                    <StatCard
                        label="Incentives"
                        value={compactMoney(sum('incentives'))}
                        icon={Gift}
                        tone="good"
                    />
                </div>

                <Tabs defaultValue="run" className="gap-4">
                    <TabsList>
                        <TabsTrigger value="run">Pay run</TabsTrigger>
                        <TabsTrigger value="incentives">Incentives</TabsTrigger>
                    </TabsList>

                    <TabsContent value="run" className="flex flex-col gap-3">
                        {pending.length > 0 && (
                            <div className="flex items-center gap-2 text-sm">
                                <StatusBadge tone="warning">
                                    {pending.length} waiting
                                </StatusBadge>
                                <span className="text-muted-foreground">
                                    Timesheets to approve before they can be
                                    paid
                                </span>
                            </div>
                        )}
                        <Card className="gap-0 py-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="ps-4">
                                            Staff
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Hours
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Base
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Overtime
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Premiums
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Incentives
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Total
                                        </TableHead>
                                        <TableHead className="pe-4">
                                            Status
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {rows.map((r) => (
                                        <TableRow key={r.employee.id}>
                                            <TableCell className="ps-4">
                                                <Person
                                                    employee={r.employee}
                                                    detail={`${r.employee.grade} · ${money(r.employee.rate)}/h`}
                                                />
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {r.timesheet.worked}
                                            </TableCell>
                                            <Amount value={r.base} />
                                            <Amount value={r.ot} />
                                            <Amount value={r.premiums} />
                                            <Amount value={r.incentives} />
                                            <TableCell className="text-end font-medium tabular-nums">
                                                {money(r.total)}
                                            </TableCell>
                                            <TableCell className="pe-4">
                                                {r.employee.type ===
                                                'Agency' ? (
                                                    <StatusBadge tone="info">
                                                        Agency invoice
                                                    </StatusBadge>
                                                ) : r.timesheet.status ===
                                                  'approved' ? (
                                                    <StatusBadge tone="success">
                                                        {exported
                                                            ? 'Sent'
                                                            : 'Ready'}
                                                    </StatusBadge>
                                                ) : (
                                                    <StatusBadge tone="warning">
                                                        Timesheet pending
                                                    </StatusBadge>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                                <TableFooter>
                                    <TableRow>
                                        <TableCell className="ps-4">
                                            Total
                                        </TableCell>
                                        <TableCell />
                                        <Amount value={sum('base')} />
                                        <Amount value={sum('ot')} />
                                        <Amount value={sum('premiums')} />
                                        <Amount value={sum('incentives')} />
                                        <TableCell className="text-end tabular-nums">
                                            {money(sum('total'))}
                                        </TableCell>
                                        <TableCell className="pe-4" />
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </Card>
                        <p className="text-xs text-muted-foreground">
                            Overtime {overtime}×, nights +{night * 100}%,
                            weekends +{weekend * 100}%. Gross, before tax.
                        </p>
                    </TabsContent>

                    <TabsContent
                        value="incentives"
                        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
                    >
                        {pay.incentives.map((plan) => (
                            <Card key={plan.id}>
                                <CardHeader>
                                    <CardTitle>{plan.name}</CardTitle>
                                    <CardDescription>
                                        {plan.rule}
                                    </CardDescription>
                                    <CardAction>
                                        <StatusBadge tone="success">
                                            Live
                                        </StatusBadge>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between text-sm">
                                            <span className="font-medium tabular-nums">
                                                {money(plan.spent)}
                                            </span>
                                            <span className="text-muted-foreground tabular-nums">
                                                of {compactMoney(plan.budget)}
                                            </span>
                                        </div>
                                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{
                                                    width: `${(plan.spent / plan.budget) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        {plan.earners.map(([id, amount]) => {
                                            const e = employees.find(
                                                (x) => x.id === id,
                                            );

                                            return (
                                                e && (
                                                    <div
                                                        key={id}
                                                        className="flex items-center gap-2 text-sm"
                                                    >
                                                        <PersonAvatar
                                                            employee={e}
                                                            className="size-6"
                                                        />
                                                        <span className="flex-1 truncate">
                                                            {e.name}
                                                        </span>
                                                        <span className="text-muted-foreground tabular-nums">
                                                            {money(amount)}
                                                        </span>
                                                    </div>
                                                )
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}

function Amount({ value }: { value: number }) {
    return (
        <TableCell className="text-end text-muted-foreground tabular-nums">
            {value > 0 ? money(value) : '–'}
        </TableCell>
    );
}

Pay.layout = {
    breadcrumbs: [{ title: 'Pay & commission', href: payRoute() }],
};
