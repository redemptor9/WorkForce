import { Link } from '@inertiajs/react';
import {
    CheckCircle2,
    LogIn,
    LogOut,
    MapPin,
    Megaphone,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/workforce/page-header';
import { ShiftChip } from '@/components/workforce/shift-chip';
import { useWorkspace } from '@/hooks/use-workspace';
import { formatDate, money } from '@/lib/format';
import { typeMap } from '@/lib/roster';
import { cn } from '@/lib/utils';
import { leave as leaveRoute } from '@/routes';
import type {
    AttendanceRow,
    Employee,
    LeaveData,
    Roster,
    SelfService,
    ShiftType,
} from '@/types';

export function SelfServiceHome({
    employees,
    shiftTypes,
    roster,
    leave,
    self,
    attendance,
}: {
    attendance: AttendanceRow[];
    employees: Employee[];
    shiftTypes: ShiftType[];
    roster: Roster;
    leave: LeaveData;
    self: SelfService;
}) {
    const { today, can, role } = useWorkspace();
    const me = employees.find((e) => e.id === self.employeeId);
    const types = typeMap(shiftTypes);
    const mine = roster.shifts.filter((s) => s.employeeId === self.employeeId);
    const next = mine
        .filter((s) => s.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))[0];
    const todayRow = attendance.find((a) => a.employeeId === self.employeeId);
    const [clockedIn, setClockedIn] = useState<{
        time: string;
        method: string;
    } | null>(
        todayRow?.in
            ? { time: todayRow.in, method: todayRow.method ?? 'Kiosk' }
            : null,
    );
    const [acked, setAcked] = useState<string[]>([]);
    const [claimed, setClaimed] = useState<string[]>([]);
    const firstName = me?.name.split(' ')[0] ?? 'there';

    return (
        <>
            <PageHeader
                title={`Hi ${firstName}`}
                description={`${formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })} · ${role.label}`}
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardDescription>
                            {next?.date === today ? 'Today' : 'Next shift'}
                        </CardDescription>
                        <CardTitle className="text-lg">
                            {next
                                ? formatDate(next.date, {
                                      weekday: 'long',
                                      day: 'numeric',
                                      month: 'short',
                                  })
                                : 'No shifts this week'}
                        </CardTitle>
                        {next && (
                            <CardAction>
                                <ShiftChip type={types[next.type]} />
                            </CardAction>
                        )}
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="size-4" aria-hidden />
                            Ward 4B, Riverside Main · inside geofence
                        </div>
                        {clockedIn && (
                            <div className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
                                <CheckCircle2 className="size-4" aria-hidden />
                                Clocked in at {clockedIn.time} ·{' '}
                                {clockedIn.method}
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="gap-2">
                        {clockedIn ? (
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => {
                                    setClockedIn(null);
                                    toast.success('Clocked out', {
                                        description:
                                            'Your hours are on your timesheet.',
                                    });
                                }}
                            >
                                <LogOut />
                                Clock out
                            </Button>
                        ) : (
                            <Button
                                size="lg"
                                disabled={!next || next.date !== today}
                                onClick={() => {
                                    const now = new Date().toLocaleTimeString(
                                        'en-GB',
                                        { hour: '2-digit', minute: '2-digit' },
                                    );
                                    setClockedIn({
                                        time: now,
                                        method: 'Mobile · GPS + selfie verified',
                                    });
                                    toast.success(`Clocked in at ${now}`, {
                                        description:
                                            'Works offline too. Punches sync when you are back online.',
                                    });
                                }}
                            >
                                <LogIn />
                                Clock in
                            </Button>
                        )}
                        <span className="text-xs text-muted-foreground">
                            No smartphone? Dial *384# to clock in by USSD.
                        </span>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader>
                        <CardDescription>Pay estimate</CardDescription>
                        <CardTitle className="text-2xl tabular-nums">
                            {money(self.payEstimate.gross)}
                        </CardTitle>
                        <CardAction>
                            <Wallet className="size-4 text-muted-foreground" />
                        </CardAction>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
                        <div className="flex justify-between">
                            <span>Hours so far</span>
                            <span className="tabular-nums">
                                {self.payEstimate.hours} h
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span>Night and weekend premiums</span>
                            <span className="tabular-nums">
                                {money(self.payEstimate.premiums)}
                            </span>
                        </div>
                        <p className="mt-2 text-xs">
                            Gross, before PAYE, NSSF and SHIF.{' '}
                            {self.payEstimate.period}.
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>My week</CardTitle>
                        <CardDescription>{roster.weekLabel}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="flex flex-col divide-y">
                            {roster.days.map((d) => {
                                const s = mine.find((x) => x.date === d.date);
                                const absence = roster.absences.find(
                                    (a) =>
                                        a.date === d.date &&
                                        a.employeeId === self.employeeId,
                                );

                                return (
                                    <li
                                        key={d.date}
                                        className={cn(
                                            'flex items-center justify-between py-2 text-sm',
                                            d.isToday && 'font-medium',
                                        )}
                                    >
                                        <span>
                                            {d.label} {d.dayOfMonth}
                                        </span>
                                        {s ? (
                                            <ShiftChip type={types[s.type]} />
                                        ) : absence ? (
                                            <Badge variant="secondary">
                                                {absence.kind}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                Off
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Open shifts</CardTitle>
                        <CardDescription>
                            Offered to you because you are qualified and rested
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {self.openShifts.map((o) => {
                            const key = `${o.date}-${o.shift}`;

                            return (
                                <div
                                    key={key}
                                    className="flex items-center justify-between gap-2 rounded-lg border p-3"
                                >
                                    <div className="min-w-0 text-sm">
                                        <div className="font-medium">
                                            {formatDate(o.date, {
                                                weekday: 'short',
                                                day: 'numeric',
                                                month: 'short',
                                            })}{' '}
                                            · {o.shift}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {o.team} · {o.premium}
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant={
                                            claimed.includes(key)
                                                ? 'secondary'
                                                : 'default'
                                        }
                                        disabled={claimed.includes(key)}
                                        onClick={() => {
                                            setClaimed((c) => [...c, key]);
                                            toast.success('Shift claimed', {
                                                description:
                                                    'Your team lead will confirm it. You will get a WhatsApp message.',
                                            });
                                        }}
                                    >
                                        {claimed.includes(key)
                                            ? 'Requested'
                                            : 'Claim'}
                                    </Button>
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                {can('leave') ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>Leave balances</CardTitle>
                            <CardAction>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    render={<Link href={leaveRoute()} />}
                                >
                                    Request
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            {leave.balances.map((b) => {
                                const t = leave.types.find(
                                    (x) => x.code === b.type,
                                );
                                const left = b.accrued + b.carryOver - b.taken;

                                return (
                                    <div
                                        key={b.type}
                                        className="flex flex-col gap-1.5"
                                    >
                                        <div className="flex justify-between text-sm">
                                            <span>{t?.name}</span>
                                            <span className="tabular-nums">
                                                {left.toFixed(1)} days left
                                            </span>
                                        </div>
                                        <Progress
                                            value={
                                                (left /
                                                    (b.entitled +
                                                        b.carryOver)) *
                                                100
                                            }
                                            aria-label={`${t?.name} leave left`}
                                        />
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Timesheet</CardTitle>
                            <CardDescription>
                                Agency workers submit hours to the agency
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            Your hours this week are matched to the shifts you
                            were offered and sent to your agency each Monday.
                        </CardContent>
                    </Card>
                )}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Announcements</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    {self.announcements.map((a) => {
                        const done = a.ack || acked.includes(a.title);

                        return (
                            <div
                                key={a.title}
                                className="flex items-center justify-between gap-3"
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <Megaphone
                                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                        aria-hidden
                                    />
                                    <div className="min-w-0 text-sm">
                                        <div className="font-medium">
                                            {a.title}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {a.from} · {a.ago}
                                        </div>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={done}
                                    onClick={() =>
                                        setAcked((x) => [...x, a.title])
                                    }
                                >
                                    {done ? 'Read' : 'Acknowledge'}
                                </Button>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>
        </>
    );
}
