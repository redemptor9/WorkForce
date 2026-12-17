import { Head } from '@inertiajs/react';
import { ArrowRight, Download, Lock, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PageHeader } from '@/components/workforce/page-header';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { daysBetween } from '@/lib/format';
import { audit as auditRoute } from '@/routes';
import type { AuditEvent } from '@/types';

const filters = [
    { value: 'all', label: 'All' },
    { value: 'approval', label: 'Approvals' },
    { value: 'override', label: 'Overrides' },
    { value: 'ai', label: 'AI decisions' },
    { value: 'permission', label: 'Access' },
    { value: 'rules', label: 'Rules' },
];

function when(at: string, today: string) {
    const [date, time] = at.split(' ');
    const ago = daysBetween(date, today);

    return ago === 0
        ? `Today ${time}`
        : ago === 1
          ? `Yesterday ${time}`
          : `${ago} days ago`;
}

function toCsv(events: AuditEvent[]) {
    const cell = (v: string | null | boolean) =>
        `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = [
        'When',
        'Who',
        'Action',
        'Record',
        'Before',
        'After',
        'Why',
        'AI',
    ];

    return [
        head,
        ...events.map((e) => [
            e.at,
            e.actor,
            e.action,
            e.entity,
            e.before,
            e.after,
            e.reason,
            e.ai,
        ]),
    ]
        .map((r) => r.map(cell).join(','))
        .join('\n');
}

export default function Audit({ events }: { events: AuditEvent[] }) {
    const { today } = useWorkspace();
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');

    const rows = events.filter(
        (e) =>
            (filter === 'all' || e.category === filter) &&
            `${e.actor} ${e.action} ${e.entity} ${e.reason ?? ''}`
                .toLowerCase()
                .includes(query.toLowerCase()),
    );

    const download = () => {
        const url = URL.createObjectURL(
            new Blob([toCsv(rows)], { type: 'text/csv' }),
        );
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-log-${today}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Head title="Audit log" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Audit log"
                    description={
                        <span className="inline-flex items-center gap-1.5">
                            <Lock className="size-3.5" aria-hidden />
                            Cannot be edited · kept 7 years
                        </span>
                    }
                    actions={
                        <>
                            <InputGroup className="w-56">
                                <InputGroupAddon>
                                    <Search />
                                </InputGroupAddon>
                                <InputGroupInput
                                    placeholder="Search"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                />
                            </InputGroup>
                            <Button variant="outline" onClick={download}>
                                <Download />
                                Export
                            </Button>
                        </>
                    }
                />

                <ToggleGroup
                    value={[filter]}
                    onValueChange={(v) => v[0] && setFilter(v[0])}
                    variant="outline"
                    size="sm"
                    className="w-fit flex-wrap"
                >
                    {filters.map((f) => (
                        <ToggleGroupItem key={f.value} value={f.value}>
                            {f.label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>

                <Card className="gap-0 py-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-4">When</TableHead>
                                <TableHead>Who</TableHead>
                                <TableHead>What</TableHead>
                                <TableHead>Change</TableHead>
                                <TableHead className="pe-4">Why</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((e) => (
                                <TableRow key={e.id} className="align-top">
                                    <TableCell className="ps-4 whitespace-nowrap text-muted-foreground tabular-nums">
                                        {when(e.at, today)}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        {e.ai ? (
                                            <StatusBadge tone="info">
                                                <Sparkles />
                                                {e.actor}
                                            </StatusBadge>
                                        ) : (
                                            e.actor
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">
                                            {e.action}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {e.entity}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap items-center gap-1.5 text-sm">
                                            {e.before && (
                                                <>
                                                    <span className="text-muted-foreground line-through">
                                                        {e.before}
                                                    </span>
                                                    <ArrowRight className="size-3.5 text-muted-foreground" />
                                                </>
                                            )}
                                            <span>{e.after}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-72 pe-4 whitespace-normal text-muted-foreground">
                                        {e.reason ?? '–'}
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

Audit.layout = {
    breadcrumbs: [{ title: 'Audit log', href: auditRoute() }],
};
