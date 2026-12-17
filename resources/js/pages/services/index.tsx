import { Head } from '@inertiajs/react';
import {
    Banknote,
    Coins,
    Plus,
    Receipt,
    Scissors,
    Trash2,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PageHeader } from '@/components/workforce/page-header';
import { PersonAvatar } from '@/components/workforce/person';
import { StatCard } from '@/components/workforce/stat-card';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { earningsFor, saleTotal } from '@/lib/commission';
import type {
    CommissionRule,
    CommissionSettings,
    Engine,
    SalonStaff,
    Sale,
    SaleLine,
    ServiceItem,
} from '@/lib/commission';
import { money } from '@/lib/format';
import { services as servicesRoute } from '@/routes';

type Props = {
    business: string;
    staff: SalonStaff[];
    catalogue: ServiceItem[];
    rules: CommissionRule[];
    settings: CommissionSettings;
    sales: Sale[];
    cashReceived: Record<Sale['payment'], number>;
    selfId: number | null;
};

const payLabel = {
    commission: 'Commission',
    base: 'Base + splits',
    chair: 'Chair rent',
};

export default function Services(props: Props) {
    const { business, staff, catalogue, rules, settings, selfId } = props;
    const { isSelfService } = useWorkspace();
    const [sales, setSales] = useState(props.sales);
    const [checkout, setCheckout] = useState(false);
    const engine: Engine = { catalogue, rules, settings, staff };

    const paid = sales.filter((s) => s.status === 'paid');
    const earnings = useMemo(
        () =>
            sales.flatMap((s) =>
                earningsFor(s, { catalogue, rules, settings, staff }),
            ),
        [sales, catalogue, rules, settings, staff],
    );

    const summary = staff.map((p) => {
        const lines = paid.flatMap((s) =>
            s.lines
                .filter((l) => l.staffId === p.id)
                .map((l) => ({ sale: s, line: l })),
        );
        const takings = lines.reduce((sum, { sale, line }) => {
            const item = catalogue.find((c) => c.id === line.serviceId)!;
            const { services } = saleTotal(sale, catalogue);

            return sum + item.price - (sale.discount * item.price) / services;
        }, 0);
        const commission = earnings
            .filter((e) => e.staffId === p.id)
            .reduce((s, e) => s + e.amount, 0);
        const tips = paid
            .filter((s) => s.lines[0]?.staffId === p.id)
            .reduce((s, x) => s + x.tip, 0);
        const guaranteed =
            p.pay === 'chair'
                ? commission
                : Math.max(commission, settings.dailyMinimum);

        return {
            person: p,
            services: lines.length,
            takings,
            commission,
            tips,
            guaranteed,
        };
    });

    const visible = isSelfService
        ? summary.filter((s) => s.person.id === selfId)
        : summary;
    const takings = paid.reduce(
        (s, x) => s + saleTotal(x, catalogue).services - x.discount,
        0,
    );
    const commission = visible.reduce((s, x) => s + x.commission, 0);

    const expected = (method: Sale['payment']) =>
        paid
            .filter((s) => s.payment === method)
            .reduce((sum, s) => sum + saleTotal(s, catalogue).total, 0);

    const name = (id: number | null) =>
        staff.find((s) => s.id === id)?.name.split(' ')[0] ?? '';

    const mine = isSelfService
        ? sales.filter((s) =>
              s.lines.some(
                  (l) => l.staffId === selfId || l.assistantId === selfId,
              ),
          )
        : sales;

    return (
        <>
            <Head title="Services & commission" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title={
                        isSelfService ? 'My services' : 'Services & commission'
                    }
                    description={business}
                    actions={
                        <Button onClick={() => setCheckout(true)}>
                            <Plus />
                            New sale
                        </Button>
                    }
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {isSelfService ? (
                        <>
                            <StatCard
                                label="Services today"
                                value={visible[0]?.services ?? 0}
                                icon={Scissors}
                            />
                            <StatCard
                                label="Takings"
                                value={money(visible[0]?.takings ?? 0)}
                                icon={Banknote}
                            />
                            <StatCard
                                label="Commission"
                                value={money(visible[0]?.commission ?? 0)}
                                icon={Coins}
                                tone="good"
                            />
                            <StatCard
                                label="Tips"
                                value={money(visible[0]?.tips ?? 0)}
                                icon={Receipt}
                            />
                        </>
                    ) : (
                        <>
                            <StatCard
                                label="Takings today"
                                value={money(takings)}
                                icon={Banknote}
                            />
                            <StatCard
                                label="Clients"
                                value={paid.length}
                                icon={Users}
                            />
                            <StatCard
                                label="Average ticket"
                                value={money(
                                    paid.length ? takings / paid.length : 0,
                                )}
                                icon={Receipt}
                            />
                            <StatCard
                                label="Commission due"
                                value={money(commission)}
                                icon={Coins}
                                tone="good"
                            />
                        </>
                    )}
                </div>

                <Tabs defaultValue="sales" className="gap-4">
                    <TabsList>
                        <TabsTrigger value="sales">Today</TabsTrigger>
                        {!isSelfService && (
                            <TabsTrigger value="staff">Staff</TabsTrigger>
                        )}
                        <TabsTrigger value="rules">Rules</TabsTrigger>
                        <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
                    </TabsList>

                    <TabsContent value="sales">
                        <Card className="gap-0 py-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="ps-4">
                                            Time
                                        </TableHead>
                                        <TableHead>Client</TableHead>
                                        <TableHead>Services</TableHead>
                                        <TableHead>Paid by</TableHead>
                                        <TableHead className="text-end">
                                            Total
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Commission
                                        </TableHead>
                                        <TableHead className="pe-4 text-end" />
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[...mine].reverse().map((s) => {
                                        const voided = s.status === 'voided';
                                        const earned = earningsFor(s, engine)
                                            .filter(
                                                (e) =>
                                                    !isSelfService ||
                                                    e.staffId === selfId,
                                            )
                                            .reduce((a, e) => a + e.amount, 0);

                                        return (
                                            <TableRow
                                                key={s.id}
                                                className={
                                                    voided ? 'opacity-50' : ''
                                                }
                                            >
                                                <TableCell className="ps-4 text-muted-foreground tabular-nums">
                                                    {s.time}
                                                </TableCell>
                                                <TableCell>
                                                    {s.customer}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-0.5 text-sm">
                                                        {s.lines.map((l, i) => (
                                                            <span key={i}>
                                                                {
                                                                    catalogue.find(
                                                                        (c) =>
                                                                            c.id ===
                                                                            l.serviceId,
                                                                    )?.name
                                                                }
                                                                <span className="text-muted-foreground">
                                                                    {' '}
                                                                    ·{' '}
                                                                    {name(
                                                                        l.staffId,
                                                                    )}
                                                                    {l.assistantId &&
                                                                        ` + ${name(l.assistantId)}`}
                                                                </span>
                                                            </span>
                                                        ))}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {s.payment}
                                                </TableCell>
                                                <TableCell className="text-end tabular-nums">
                                                    {voided ? (
                                                        <StatusBadge tone="muted">
                                                            Voided
                                                        </StatusBadge>
                                                    ) : (
                                                        money(
                                                            saleTotal(
                                                                s,
                                                                catalogue,
                                                            ).total,
                                                        )
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-end text-muted-foreground tabular-nums">
                                                    {voided
                                                        ? '–'
                                                        : money(earned)}
                                                </TableCell>
                                                <TableCell className="pe-4 text-end">
                                                    {!voided &&
                                                        !isSelfService && (
                                                            <Button
                                                                size="xs"
                                                                variant="ghost"
                                                                onClick={() => {
                                                                    setSales(
                                                                        (all) =>
                                                                            all.map(
                                                                                (
                                                                                    x,
                                                                                ) =>
                                                                                    x.id ===
                                                                                    s.id
                                                                                        ? {
                                                                                              ...x,
                                                                                              status: 'voided',
                                                                                          }
                                                                                        : x,
                                                                            ),
                                                                    );
                                                                    toast.success(
                                                                        'Sale voided',
                                                                        {
                                                                            description:
                                                                                'Commission on it was reversed.',
                                                                        },
                                                                    );
                                                                }}
                                                            >
                                                                Void
                                                            </Button>
                                                        )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </Card>
                    </TabsContent>

                    <TabsContent value="staff" className="flex flex-col gap-4">
                        <Card className="gap-0 py-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="ps-4">
                                            Staff
                                        </TableHead>
                                        <TableHead>Pay</TableHead>
                                        <TableHead className="text-end">
                                            Services
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Takings
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Commission
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Tips
                                        </TableHead>
                                        <TableHead className="pe-4 text-end">
                                            Paid today
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {summary.map((r) => (
                                        <TableRow key={r.person.id}>
                                            <TableCell className="ps-4">
                                                <div className="flex items-center gap-2.5">
                                                    <PersonAvatar
                                                        employee={r.person}
                                                    />
                                                    <div>
                                                        <div className="text-sm font-medium">
                                                            {r.person.name}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {r.person.level}
                                                            {r.person
                                                                .monthToDate >=
                                                                settings.tier
                                                                    .target &&
                                                                ' · over target'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {payLabel[r.person.pay]}
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {r.services}
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {money(r.takings)}
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {money(r.commission)}
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {money(r.tips)}
                                            </TableCell>
                                            <TableCell className="pe-4 text-end font-medium tabular-nums">
                                                {money(r.guaranteed + r.tips)}
                                                {r.guaranteed >
                                                    r.commission && (
                                                    <div className="text-[11px] font-normal text-muted-foreground">
                                                        minimum applied
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>

                        <Card className="flex-row flex-wrap gap-6 px-4 py-3 text-sm">
                            <span className="font-medium">Cash check</span>
                            {(['Cash', 'M-Pesa', 'Card'] as const).map((m) => {
                                const diff =
                                    props.cashReceived[m] - expected(m);

                                return (
                                    <span
                                        key={m}
                                        className="flex items-center gap-2"
                                    >
                                        <span className="text-muted-foreground">
                                            {m}
                                        </span>
                                        <span className="tabular-nums">
                                            {money(props.cashReceived[m])}
                                        </span>
                                        {diff === 0 ? (
                                            <StatusBadge tone="success">
                                                Matches
                                            </StatusBadge>
                                        ) : (
                                            <StatusBadge
                                                tone={
                                                    diff < 0
                                                        ? 'danger'
                                                        : 'warning'
                                                }
                                            >
                                                {diff < 0 ? 'Short' : 'Over'}{' '}
                                                {money(Math.abs(diff))}
                                            </StatusBadge>
                                        )}
                                    </span>
                                );
                            })}
                        </Card>
                    </TabsContent>

                    <TabsContent value="rules">
                        <Card className="gap-0 py-0">
                            <Table>
                                <TableBody>
                                    {rules.map((r) => (
                                        <TableRow key={r.id}>
                                            <TableCell className="ps-4 font-medium">
                                                {r.appliesTo}
                                            </TableCell>
                                            <TableCell className="pe-4 text-muted-foreground">
                                                {r.summary}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {[
                                        [
                                            'Over target',
                                            `+${settings.tier.bonusRate}% once the month passes ${money(settings.tier.target)}`,
                                        ],
                                        [
                                            'Products',
                                            `${settings.productRate}% of products sold`,
                                        ],
                                        [
                                            'Rebooked client',
                                            `+${money(settings.rebookBonus)}`,
                                        ],
                                        [
                                            'Split service',
                                            `Assistant ${settings.assistantShare}%, stylist ${100 - settings.assistantShare}%`,
                                        ],
                                        [
                                            'Chair rent',
                                            `${money(settings.chairRent)} a week, keeps takings`,
                                        ],
                                        [
                                            'Guaranteed minimum',
                                            `${money(settings.dailyMinimum)} a day`,
                                        ],
                                    ].map(([a, b]) => (
                                        <TableRow key={a}>
                                            <TableCell className="ps-4 font-medium">
                                                {a}
                                            </TableCell>
                                            <TableCell className="pe-4 text-muted-foreground">
                                                {b}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>
                    </TabsContent>

                    <TabsContent value="catalogue">
                        <Card className="gap-0 py-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="ps-4">
                                            Service
                                        </TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead className="text-end">
                                            Minutes
                                        </TableHead>
                                        <TableHead className="text-end">
                                            Product cost
                                        </TableHead>
                                        <TableHead className="pe-4 text-end">
                                            Price
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {catalogue.map((c) => (
                                        <TableRow key={c.id}>
                                            <TableCell className="ps-4 font-medium">
                                                {c.name}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {c.category}
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {c.minutes}
                                            </TableCell>
                                            <TableCell className="text-end text-muted-foreground tabular-nums">
                                                {c.productCost
                                                    ? money(c.productCost)
                                                    : '–'}
                                            </TableCell>
                                            <TableCell className="pe-4 text-end tabular-nums">
                                                {money(c.price)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            <CheckoutDialog
                open={checkout}
                onOpenChange={setCheckout}
                engine={engine}
                defaultStaff={selfId ?? staff[0].id}
                onRecord={(sale) => {
                    setSales((all) => [...all, sale]);
                    setCheckout(false);
                    toast.success('Sale recorded', {
                        description: `${money(saleTotal(sale, catalogue).total)} by ${sale.payment}. Commission added.`,
                    });
                }}
            />
        </>
    );
}

function CheckoutDialog({
    open,
    onOpenChange,
    engine,
    defaultStaff,
    onRecord,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    engine: Engine;
    defaultStaff: number;
    onRecord: (sale: Sale) => void;
}) {
    const { catalogue, staff } = engine;
    const blank: SaleLine = {
        serviceId: catalogue[0].id,
        staffId: defaultStaff,
        assistantId: null,
    };
    const [customer, setCustomer] = useState('Walk-in');
    const [lines, setLines] = useState<SaleLine[]>([blank]);
    const [discount, setDiscount] = useState(0);
    const [tip, setTip] = useState(0);
    const [products, setProducts] = useState(0);
    const [payment, setPayment] = useState<Sale['payment']>('M-Pesa');
    const [rebooked, setRebooked] = useState(false);

    const now = new Date();
    const sale: Sale = {
        id: now.getTime(),
        time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        customer: customer.trim() || 'Walk-in',
        lines,
        discount,
        tip,
        products,
        payment,
        rebooked,
        status: 'paid',
    };
    const earnings = earningsFor(sale, engine);
    const byStaff = staff
        .map((p) => ({
            person: p,
            amount: earnings
                .filter((e) => e.staffId === p.id)
                .reduce((s, e) => s + e.amount, 0),
        }))
        .filter((x) => x.amount > 0);

    const setLine = (i: number, patch: Partial<SaleLine>) =>
        setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

    const reset = () => {
        setCustomer('Walk-in');
        setLines([blank]);
        setDiscount(0);
        setTip(0);
        setProducts(0);
        setRebooked(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>New sale</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="customer">Client</Label>
                        <Input
                            id="customer"
                            value={customer}
                            onChange={(e) => setCustomer(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label>Services</Label>
                        {lines.map((l, i) => (
                            <div
                                key={i}
                                className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2"
                            >
                                <NativeSelect
                                    value={l.serviceId}
                                    onChange={(e) =>
                                        setLine(i, {
                                            serviceId: Number(e.target.value),
                                        })
                                    }
                                    aria-label="Service"
                                    className="w-full"
                                >
                                    {catalogue.map((c) => (
                                        <NativeSelectOption
                                            key={c.id}
                                            value={c.id}
                                        >
                                            {c.name} · {c.price}
                                        </NativeSelectOption>
                                    ))}
                                </NativeSelect>
                                <NativeSelect
                                    value={l.staffId}
                                    onChange={(e) =>
                                        setLine(i, {
                                            staffId: Number(e.target.value),
                                        })
                                    }
                                    aria-label="Done by"
                                    className="w-full"
                                >
                                    {staff
                                        .filter((p) => p.pay !== 'base')
                                        .map((p) => (
                                            <NativeSelectOption
                                                key={p.id}
                                                value={p.id}
                                            >
                                                {p.name}
                                            </NativeSelectOption>
                                        ))}
                                </NativeSelect>
                                <NativeSelect
                                    value={l.assistantId ?? ''}
                                    onChange={(e) =>
                                        setLine(i, {
                                            assistantId: e.target.value
                                                ? Number(e.target.value)
                                                : null,
                                        })
                                    }
                                    aria-label="Assistant"
                                    className="w-full"
                                >
                                    <NativeSelectOption value="">
                                        No assistant
                                    </NativeSelectOption>
                                    {staff
                                        .filter((p) => p.id !== l.staffId)
                                        .map((p) => (
                                            <NativeSelectOption
                                                key={p.id}
                                                value={p.id}
                                            >
                                                + {p.name}
                                            </NativeSelectOption>
                                        ))}
                                </NativeSelect>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Remove service"
                                    disabled={lines.length === 1}
                                    onClick={() =>
                                        setLines((ls) =>
                                            ls.filter((_, j) => j !== i),
                                        )
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        ))}
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-fit"
                            onClick={() => setLines((ls) => [...ls, blank])}
                        >
                            <Plus />
                            Add service
                        </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        {(
                            [
                                ['Discount', discount, setDiscount],
                                ['Tip', tip, setTip],
                                ['Products sold', products, setProducts],
                            ] as const
                        ).map(([label, value, set]) => (
                            <div key={label} className="flex flex-col gap-1.5">
                                <Label htmlFor={label}>{label}</Label>
                                <Input
                                    id={label}
                                    type="number"
                                    min={0}
                                    value={value}
                                    onChange={(e) =>
                                        set(Math.max(0, Number(e.target.value)))
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <ToggleGroup
                            value={[payment]}
                            onValueChange={(v) =>
                                v[0] && setPayment(v[0] as Sale['payment'])
                            }
                            variant="outline"
                            size="sm"
                        >
                            {(['M-Pesa', 'Cash', 'Card'] as const).map((m) => (
                                <ToggleGroupItem key={m} value={m}>
                                    {m}
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                        <Label className="flex items-center gap-2 font-normal">
                            <Checkbox
                                checked={rebooked}
                                onCheckedChange={(v) => setRebooked(v === true)}
                            />
                            Booked next visit
                        </Label>
                    </div>

                    <div className="flex flex-col gap-1.5 rounded-lg bg-muted/50 p-3 text-sm">
                        <div className="flex justify-between font-medium">
                            <span>Total</span>
                            <span className="tabular-nums">
                                {money(saleTotal(sale, catalogue).total)}
                            </span>
                        </div>
                        {byStaff.map((x) => (
                            <div
                                key={x.person.id}
                                className="flex justify-between text-muted-foreground"
                            >
                                <span>{x.person.name}</span>
                                <span className="tabular-nums">
                                    {money(x.amount)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            onRecord(sale);
                            reset();
                        }}
                    >
                        Record sale
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

Services.layout = {
    breadcrumbs: [{ title: 'Services', href: servicesRoute() }],
};
