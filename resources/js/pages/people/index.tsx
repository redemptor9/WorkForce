import { Head } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from '@/components/ui/input-group';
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
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { daysBetween, formatDate, money } from '@/lib/format';
import { people as peopleRoute } from '@/routes';
import type { Employee, Timesheet } from '@/types';

type Props = { employees: Employee[]; timesheets: Timesheet[] };

/**
 * Wellbeing risk from overtime, night hours and time since leave. Shown to
 * the person, their lead and HR only, never to peers.
 */
function wellbeing(e: Employee, t: Timesheet | undefined) {
    let score = 0;

    if ((e.lastLeaveDaysAgo ?? 0) > 180) {
        score += 2;
    }

    if ((t?.overtime ?? 0) > 3) {
        score += 1;
    }

    if ((t?.nightHours ?? 0) > 40) {
        score += 1;
    }

    if (score >= 3) {
        return { tone: 'danger' as const, label: 'High' };
    }

    return score >= 1
        ? { tone: 'warning' as const, label: 'Watch' }
        : { tone: 'success' as const, label: 'OK' };
}

export default function People({ employees, timesheets }: Props) {
    const { today, organisation, team } = useWorkspace();
    const [query, setQuery] = useState('');
    const rows = employees.filter((e) =>
        `${e.name} ${e.role} ${e.grade}`
            .toLowerCase()
            .includes(query.toLowerCase()),
    );

    return (
        <>
            <Head title="People" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="People"
                    description={`${employees.length} staff in ${team}, ${organisation}`}
                    actions={
                        <InputGroup className="w-64">
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                            <InputGroupInput
                                placeholder="Search name or role"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                aria-label="Search people"
                            />
                        </InputGroup>
                    }
                />

                <Card className="py-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-4">Name</TableHead>
                                <TableHead>Contract</TableHead>
                                <TableHead className="text-end">
                                    Rate / h
                                </TableHead>
                                <TableHead>Licences</TableHead>
                                <TableHead>Last leave</TableHead>
                                <TableHead className="pe-4">
                                    Wellbeing
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((e) => {
                                const w = wellbeing(
                                    e,
                                    timesheets.find(
                                        (t) => t.employeeId === e.id,
                                    ),
                                );

                                return (
                                    <TableRow key={e.id}>
                                        <TableCell className="ps-4">
                                            <Person employee={e} />
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {e.type}
                                            {e.contractHours > 0 &&
                                                ` · ${e.contractHours} h`}
                                        </TableCell>
                                        <TableCell className="text-end tabular-nums">
                                            {money(e.rate)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {e.certifications.map((c) => {
                                                    const left = daysBetween(
                                                        today,
                                                        c.expires,
                                                    );
                                                    let tone:
                                                        | 'danger'
                                                        | 'warning'
                                                        | 'muted' = 'muted';
                                                    let suffix = ` · ${formatDate(c.expires, { month: 'short', year: '2-digit' })}`;

                                                    if (left < 0) {
                                                        tone = 'danger';
                                                        suffix = ' expired';
                                                    } else if (left <= 30) {
                                                        tone = 'warning';
                                                        suffix = ` · ${left} d left`;
                                                    }

                                                    return (
                                                        <StatusBadge
                                                            key={c.name}
                                                            tone={tone}
                                                        >
                                                            {c.name}
                                                            {suffix}
                                                        </StatusBadge>
                                                    );
                                                })}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {e.lastLeaveDaysAgo === null
                                                ? '—'
                                                : e.lastLeaveDaysAgo === 0
                                                  ? 'On leave'
                                                  : `${e.lastLeaveDaysAgo} days ago`}
                                        </TableCell>
                                        <TableCell className="pe-4">
                                            <StatusBadge tone={w.tone}>
                                                {w.label}
                                            </StatusBadge>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </Card>
                <p className="text-xs text-muted-foreground">
                    Wellbeing uses overtime, night hours and time since leave.
                    Only the person, their lead and HR can see it.
                </p>
            </div>
        </>
    );
}

People.layout = {
    breadcrumbs: [{ title: 'People', href: peopleRoute() }],
};
