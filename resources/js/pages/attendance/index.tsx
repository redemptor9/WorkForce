import { Head } from '@inertiajs/react';
import {
    Fingerprint,
    Lock,
    MapPin,
    Smartphone,
    TimerOff,
    UserRoundX,
    Users,
} from 'lucide-react';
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
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AttendanceStatus } from '@/components/workforce/attendance-status';
import { PageHeader } from '@/components/workforce/page-header';
import { Person } from '@/components/workforce/person';
import { StatCard } from '@/components/workforce/stat-card';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { hours, money } from '@/lib/format';
import { attendance as attendanceRoute } from '@/routes';
import type {
    AttendanceRow,
    Employee,
    Roster,
    SelfService,
    ShiftType,
    Timesheet,
} from '@/types';

type Props = {
    employees: Employee[];
    attendance: AttendanceRow[];
    timesheets: Timesheet[];
    self: SelfService | null;
    shiftTypes: ShiftType[];
    roster: Roster;
};

export default function Attendance({
    employees,
    attendance,
    timesheets,
    self,
}: Props) {
    const { can } = useWorkspace();
    const byId = useMemo(
        () => new Map(employees.map((e) => [e.id, e])),
        [employees],
    );

    return (
        <>
            <Head title="Time & attendance" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={self ? 'Clock in & hours' : 'Time & attendance'}
                    description={
                        self
                            ? 'Your punches and hours for this pay period'
                            : 'Punches are matched to the roster automatically. You only see what needs a decision.'
                    }
                />

                {self ? (
                    <SelfTime
                        attendance={attendance}
                        timesheets={timesheets}
                        employee={byId.get(self.employeeId)}
                    />
                ) : (
                    <Tabs defaultValue="live" className="gap-4">
                        <TabsList>
                            <TabsTrigger value="live">Live today</TabsTrigger>
                            <TabsTrigger value="timesheets">
                                Timesheets
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="live">
                            <Live attendance={attendance} byId={byId} />
                        </TabsContent>
                        <TabsContent value="timesheets">
                            <Timesheets
                                timesheets={timesheets}
                                byId={byId}
                                canApprove={can('attendance.approve')}
                            />
                        </TabsContent>
                    </Tabs>
                )}
            </div>
        </>
    );
}

function Live({
    attendance,
    byId,
}: {
    attendance: AttendanceRow[];
    byId: Map<number, Employee>;
}) {
    const [review, setReview] = useState<AttendanceRow | null>(null);
    const [resolved, setResolved] = useState<number[]>([]);
    const count = (s: AttendanceRow['status']) =>
        attendance.filter((a) => a.status === s).length;

    return (
        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                    label="On shift now"
                    value={attendance.filter((a) => a.in).length}
                    hint={`${count('upcoming')} more start tonight`}
                    icon={Users}
                />
                <StatCard
                    label="Late"
                    value={count('late')}
                    hint="Grace period 10 min"
                    tone={count('late') ? 'warn' : 'good'}
                    icon={TimerOff}
                />
                <StatCard
                    label="No clock-in"
                    value={count('missed')}
                    hint="Cover can be offered in one tap"
                    tone={count('missed') ? 'bad' : 'good'}
                    icon={UserRoundX}
                />
                <StatCard
                    label="Punches to check"
                    value={count('flagged')}
                    hint="Possible buddy punching or GPS spoofing"
                    tone={count('flagged') ? 'bad' : 'good'}
                    icon={Fingerprint}
                />
            </div>

            <Card className="py-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="ps-4">Staff</TableHead>
                            <TableHead>Shift</TableHead>
                            <TableHead>Clocked in</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="pe-4 text-end">
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {attendance.map((row) => {
                            const e = byId.get(row.employeeId);
                            const done = resolved.includes(row.employeeId);

                            return e ? (
                                <TableRow key={row.employeeId}>
                                    <TableCell className="ps-4">
                                        <Person employee={e} />
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {row.shift}
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {row.in ?? '—'}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {row.method ?? '—'}
                                    </TableCell>
                                    <TableCell>
                                        {done ? (
                                            <StatusBadge tone="muted">
                                                Resolved
                                            </StatusBadge>
                                        ) : (
                                            <AttendanceStatus row={row} />
                                        )}
                                    </TableCell>
                                    <TableCell className="pe-4 text-end">
                                        {!done && row.status === 'missed' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => {
                                                    setResolved((r) => [
                                                        ...r,
                                                        row.employeeId,
                                                    ]);
                                                    toast.success(
                                                        'Cover offered to Halima Abdi',
                                                        {
                                                            description:
                                                                'Ranked first: certified, rested, no overtime. Next in line gets it if she declines in 10 min.',
                                                        },
                                                    );
                                                }}
                                            >
                                                Offer cover
                                            </Button>
                                        )}
                                        {!done && row.status === 'flagged' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setReview(row)}
                                            >
                                                Review punch
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : null;
                        })}
                    </TableBody>
                </Table>
            </Card>

            <Dialog
                open={review !== null}
                onOpenChange={(o) => !o && setReview(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Check this punch</DialogTitle>
                        <DialogDescription>
                            {review && byId.get(review.employeeId)?.name}{' '}
                            clocked in at {review?.in}. Anomaly detection
                            flagged it.
                        </DialogDescription>
                    </DialogHeader>
                    <ul className="flex flex-col gap-2 text-sm">
                        <li className="flex items-center gap-2">
                            <Smartphone className="size-4 text-destructive" />
                            {review?.flag}
                        </li>
                        <li className="flex items-center gap-2">
                            <MapPin className="size-4 text-success" />
                            Inside the Riverside Main geofence
                        </li>
                        <li className="flex items-center gap-2">
                            <Fingerprint className="size-4 text-warning-foreground dark:text-warning" />
                            Selfie match 71% (threshold 80%)
                        </li>
                    </ul>
                    <p className="text-xs text-muted-foreground">
                        Only the face template is stored, never the photo. A
                        human decides; the result goes to the audit log.
                    </p>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                if (review) {
                                    setResolved((r) => [
                                        ...r,
                                        review.employeeId,
                                    ]);
                                }
                                setReview(null);
                                toast('Punch rejected', {
                                    description:
                                        'The hours are held until the employee confirms them.',
                                });
                            }}
                        >
                            Reject punch
                        </Button>
                        <Button
                            onClick={() => {
                                if (review) {
                                    setResolved((r) => [
                                        ...r,
                                        review.employeeId,
                                    ]);
                                }
                                setReview(null);
                                toast.success('Punch confirmed as genuine');
                            }}
                        >
                            Confirm genuine
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function Timesheets({
    timesheets,
    byId,
    canApprove,
}: {
    timesheets: Timesheet[];
    byId: Map<number, Employee>;
    canApprove: boolean;
}) {
    const [exceptionsOnly, setExceptionsOnly] = useState(true);
    const [approved, setApproved] = useState<number[]>(
        timesheets
            .filter((t) => t.status === 'approved')
            .map((t) => t.employeeId),
    );
    const rows = timesheets.filter(
        (t) => !exceptionsOnly || t.exceptions.length > 0,
    );
    const clean = timesheets.filter(
        (t) => t.exceptions.length === 0 && !approved.includes(t.employeeId),
    );
    const allApproved = approved.length === timesheets.length;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Pay period {timesheets[0]?.period}</CardTitle>
                <CardDescription>
                    {approved.length} of {timesheets.length} approved. Overtime,
                    night and weekend premiums are calculated by rule.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Switch
                            id="exceptions-only"
                            checked={exceptionsOnly}
                            onCheckedChange={setExceptionsOnly}
                        />
                        <Label htmlFor="exceptions-only">Exceptions only</Label>
                    </div>
                    {canApprove && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={clean.length === 0}
                                onClick={() => {
                                    setApproved((a) => [
                                        ...a,
                                        ...clean.map((t) => t.employeeId),
                                    ]);
                                    toast.success(
                                        `Approved ${clean.length} timesheets with no exceptions`,
                                    );
                                }}
                            >
                                Approve {clean.length} without exceptions
                            </Button>
                            <Button
                                size="sm"
                                disabled={!allApproved}
                                onClick={() =>
                                    toast.success('Pay period locked', {
                                        description:
                                            'Hours exported to payroll. Any later change is recalculated and audited.',
                                    })
                                }
                            >
                                <Lock />
                                Lock period
                            </Button>
                        </div>
                    )}
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-3">Staff</TableHead>
                                <TableHead className="text-end">
                                    Rostered
                                </TableHead>
                                <TableHead className="text-end">
                                    Worked
                                </TableHead>
                                <TableHead className="text-end">
                                    Overtime
                                </TableHead>
                                <TableHead className="text-end">
                                    Night
                                </TableHead>
                                <TableHead className="text-end">
                                    Gross est.
                                </TableHead>
                                <TableHead>Exceptions</TableHead>
                                <TableHead className="pe-3 text-end">
                                    Status
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((t) => {
                                const e = byId.get(t.employeeId);
                                const isApproved = approved.includes(
                                    t.employeeId,
                                );
                                const gross = e
                                    ? Math.round(
                                          e.rate *
                                              (t.worked +
                                                  t.overtime * 0.5 +
                                                  t.nightHours * 0.25 +
                                                  t.weekendHours * 0.5),
                                      )
                                    : 0;

                                return e ? (
                                    <TableRow key={t.employeeId}>
                                        <TableCell className="ps-3">
                                            <Person employee={e} />
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {hours(t.scheduled)}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {hours(t.worked)}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {t.overtime
                                                ? hours(t.overtime)
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {t.nightHours
                                                ? hours(t.nightHours)
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {money(gross)}
                                        </TableCell>
                                        <TableCell className="max-w-64 whitespace-normal">
                                            <div className="flex flex-wrap gap-1">
                                                {t.exceptions.length === 0 ? (
                                                    <span className="text-muted-foreground">
                                                        None
                                                    </span>
                                                ) : (
                                                    t.exceptions.map((x) => (
                                                        <StatusBadge
                                                            key={x}
                                                            tone="warning"
                                                            className="h-auto whitespace-normal"
                                                        >
                                                            {x}
                                                        </StatusBadge>
                                                    ))
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="pe-3 text-end">
                                            {isApproved ? (
                                                <StatusBadge tone="success">
                                                    Approved
                                                </StatusBadge>
                                            ) : canApprove ? (
                                                <Button
                                                    size="xs"
                                                    onClick={() =>
                                                        setApproved((a) => [
                                                            ...a,
                                                            t.employeeId,
                                                        ])
                                                    }
                                                >
                                                    Approve
                                                </Button>
                                            ) : (
                                                <StatusBadge tone="muted">
                                                    Pending
                                                </StatusBadge>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ) : null;
                            })}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}

function SelfTime({
    attendance,
    timesheets,
    employee,
}: {
    attendance: AttendanceRow[];
    timesheets: Timesheet[];
    employee: Employee | undefined;
}) {
    const today = attendance[0];
    const sheet = timesheets[0];

    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Today</CardTitle>
                    <CardDescription>
                        {today ? today.shift : 'You are not rostered today'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="size-4" />
                        Clock in from the app inside the ward geofence, at the
                        kiosk with your card, or by dialling *384#.
                    </div>
                    {today && <AttendanceStatus row={today} />}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Last pay period</CardTitle>
                    <CardDescription>{sheet?.period}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 text-sm">
                    {sheet ? (
                        <>
                            <Metric
                                label="Rostered"
                                value={hours(sheet.scheduled)}
                            />
                            <Metric
                                label="Worked"
                                value={hours(sheet.worked)}
                            />
                            <Metric
                                label="Night hours"
                                value={hours(sheet.nightHours)}
                            />
                            <Metric
                                label="Status"
                                value={
                                    sheet.status === 'approved'
                                        ? 'Approved'
                                        : 'With your team lead'
                                }
                            />
                            {employee && (
                                <Metric
                                    label="Gross estimate"
                                    value={money(
                                        Math.round(
                                            employee.rate *
                                                (sheet.worked +
                                                    sheet.nightHours * 0.25),
                                        ),
                                    )}
                                />
                            )}
                        </>
                    ) : (
                        <p className="text-muted-foreground">
                            No timesheet yet.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function Metric({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="font-medium tabular-nums">{value}</div>
        </div>
    );
}

Attendance.layout = {
    breadcrumbs: [{ title: 'Time & attendance', href: attendanceRoute() }],
};
