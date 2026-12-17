import { Head, router } from '@inertiajs/react';
import { AlertTriangle, Building, Search, Users, Wallet } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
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
import { StatCard } from '@/components/workforce/stat-card';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { compactMoney, money } from '@/lib/format';
import { dashboard, tenants as tenantsRoute } from '@/routes';
import { industry as industryRoute } from '@/routes/demo';
import type { Tenant } from '@/types';

const tiers = ['All', 'Micro', 'Small', 'Mid-market', 'Enterprise'];

const statusTone = {
    active: { tone: 'success', label: 'Active' },
    trial: { tone: 'info', label: 'Trial' },
    past_due: { tone: 'danger', label: 'Past due' },
} as const;

export default function Tenants({ tenants }: { tenants: Tenant[] }) {
    const { industries } = useWorkspace();
    const [query, setQuery] = useState('');
    const [tier, setTier] = useState('All');
    const [grants, setGrants] = useState<number[]>([]);

    const industryName = (v: string) =>
        industries.find((i) => i.value === v)?.label ?? v;
    const rows = tenants.filter(
        (t) =>
            (tier === 'All' || t.tier === tier) &&
            `${t.name} ${t.country} ${industryName(t.industry)}`
                .toLowerCase()
                .includes(query.toLowerCase()),
    );
    const mrr = tenants.reduce((s, t) => s + t.mrr, 0);
    const people = tenants.reduce((s, t) => s + t.employees, 0);
    const trials = tenants.filter((t) => t.status === 'trial').length;
    const pastDue = tenants.filter((t) => t.status === 'past_due').length;

    const open = (t: Tenant) =>
        router.post(
            industryRoute.url(),
            { industry: t.industry },
            { onSuccess: () => router.visit(dashboard().url) },
        );

    return (
        <>
            <Head title="Tenants" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Tenants"
                    description={`${tenants.length} organisations`}
                    actions={
                        <InputGroup className="w-64">
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                            <InputGroupInput
                                placeholder="Search tenants"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </InputGroup>
                    }
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Tenants"
                        value={tenants.length}
                        hint={`${trials} on trial`}
                        icon={Building}
                    />
                    <StatCard
                        label="People managed"
                        value={people.toLocaleString()}
                        icon={Users}
                    />
                    <StatCard
                        label="Monthly revenue"
                        value={compactMoney(mrr)}
                        icon={Wallet}
                        tone="good"
                    />
                    <StatCard
                        label="Past due"
                        value={pastDue}
                        icon={AlertTriangle}
                        tone={pastDue > 0 ? 'bad' : 'default'}
                    />
                </div>

                <ToggleGroup
                    value={[tier]}
                    onValueChange={(v) => v[0] && setTier(v[0])}
                    variant="outline"
                    size="sm"
                    className="w-fit"
                >
                    {tiers.map((t) => (
                        <ToggleGroupItem key={t} value={t}>
                            {t}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>

                <Card className="gap-0 py-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-4">
                                    Organisation
                                </TableHead>
                                <TableHead>Industry</TableHead>
                                <TableHead>Tier</TableHead>
                                <TableHead className="text-end">
                                    People
                                </TableHead>
                                <TableHead className="text-end">
                                    Sites
                                </TableHead>
                                <TableHead className="text-end">MRR</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="pe-4 text-end" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell className="ps-4">
                                        <div className="font-medium">
                                            {t.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {t.country} · {t.plan}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {industryName(t.industry)}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {t.tier}
                                    </TableCell>
                                    <TableCell className="text-end tabular-nums">
                                        {t.employees.toLocaleString()}
                                    </TableCell>
                                    <TableCell className="text-end tabular-nums">
                                        {t.sites}
                                    </TableCell>
                                    <TableCell className="text-end tabular-nums">
                                        {t.mrr ? money(t.mrr) : 'Free'}
                                    </TableCell>
                                    <TableCell>
                                        <StatusBadge
                                            tone={statusTone[t.status].tone}
                                        >
                                            {statusTone[t.status].label}
                                        </StatusBadge>
                                    </TableCell>
                                    <TableCell className="pe-4">
                                        <div className="flex justify-end gap-1.5">
                                            <Button
                                                size="xs"
                                                variant="ghost"
                                                disabled={grants.includes(t.id)}
                                                onClick={() => {
                                                    setGrants((g) => [
                                                        ...g,
                                                        t.id,
                                                    ]);
                                                    toast.success(
                                                        'Support grant opened',
                                                        {
                                                            description: `24 h read-only access to ${t.name}, written to the audit log.`,
                                                        },
                                                    );
                                                }}
                                            >
                                                {grants.includes(t.id)
                                                    ? 'Grant open'
                                                    : 'Support grant'}
                                            </Button>
                                            <Button
                                                size="xs"
                                                variant="outline"
                                                onClick={() => open(t)}
                                            >
                                                Open
                                            </Button>
                                        </div>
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

Tenants.layout = {
    breadcrumbs: [{ title: 'Tenants', href: tenantsRoute() }],
};
