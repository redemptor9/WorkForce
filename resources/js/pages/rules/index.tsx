import { Head } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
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
import { switchIndustry } from '@/components/workforce/industry-switcher';
import { PageHeader } from '@/components/workforce/page-header';
import { RuleBuilder } from '@/components/workforce/rule-builder';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { hours } from '@/lib/format';
import { shiftStyles } from '@/lib/roster';
import { cn } from '@/lib/utils';
import { rules as rulesRoute } from '@/routes';
import type { CustomRule, Rule, RuleGroup, ShiftType } from '@/types';

type Props = {
    groups: RuleGroup[];
    shiftTypes: ShiftType[];
    shiftPremiums: Record<string, number>;
    customRules: CustomRule[];
};

export default function Rules({
    groups: initial,
    shiftTypes,
    shiftPremiums,
    customRules,
}: Props) {
    const { can, template, industry, industries } = useWorkspace();
    const editable = can('rules.edit');
    const [saved, setSaved] = useState(initial);
    const [groups, setGroups] = useState(initial);
    const dirty = JSON.stringify(groups) !== JSON.stringify(saved);

    const update = (id: string, patch: Partial<Rule>) =>
        setGroups((gs) =>
            gs.map((g) => ({
                ...g,
                rules: g.rules.map((r) =>
                    r.id === id ? { ...r, ...patch } : r,
                ),
            })),
        );

    return (
        <>
            <Head title="Rules & templates" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Rules & templates"
                    description={`${template} template`}
                    actions={
                        editable ? (
                            dirty && (
                                <>
                                    <Button
                                        variant="ghost"
                                        onClick={() => setGroups(saved)}
                                    >
                                        Discard
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            setSaved(groups);
                                            toast.success('Rules saved', {
                                                description:
                                                    'The roster is checked against them from now on.',
                                            });
                                        }}
                                    >
                                        Save changes
                                    </Button>
                                </>
                            )
                        ) : (
                            <StatusBadge tone="muted">View only</StatusBadge>
                        )
                    }
                />

                <Tabs defaultValue="rules" className="gap-4">
                    <TabsList>
                        <TabsTrigger value="rules">Rules</TabsTrigger>
                        <TabsTrigger value="builder">Custom rules</TabsTrigger>
                        <TabsTrigger value="shifts">Shift types</TabsTrigger>
                        <TabsTrigger value="templates">Templates</TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value="rules"
                        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
                    >
                        {groups.map((group) => (
                            <Card key={group.name} className="gap-2">
                                <CardHeader>
                                    <CardTitle>{group.name}</CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col divide-y">
                                    {group.rules.map((rule) => (
                                        <div
                                            key={rule.id}
                                            className={cn(
                                                'flex flex-wrap items-center gap-3 py-3',
                                                !rule.enabled && 'opacity-60',
                                            )}
                                        >
                                            <Switch
                                                checked={rule.enabled}
                                                disabled={!editable}
                                                onCheckedChange={(enabled) =>
                                                    update(rule.id, { enabled })
                                                }
                                                aria-label={rule.name}
                                            />
                                            <div className="min-w-40 flex-1">
                                                <div className="text-sm font-medium">
                                                    {rule.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {rule.source}
                                                </div>
                                            </div>
                                            {rule.value !== null && (
                                                <div className="flex items-center gap-1.5">
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        value={rule.value}
                                                        disabled={
                                                            !editable ||
                                                            !rule.enabled
                                                        }
                                                        onChange={(e) =>
                                                            update(rule.id, {
                                                                value: Number(
                                                                    e.target
                                                                        .value,
                                                                ),
                                                            })
                                                        }
                                                        className="h-7 w-16 text-end tabular-nums"
                                                        aria-label={`${rule.name} value`}
                                                    />
                                                    <span className="w-10 text-xs text-muted-foreground">
                                                        {rule.unit}
                                                    </span>
                                                </div>
                                            )}
                                            <NativeSelect
                                                size="sm"
                                                value={rule.severity}
                                                disabled={
                                                    !editable || !rule.enabled
                                                }
                                                onChange={(e) =>
                                                    update(rule.id, {
                                                        severity: e.target
                                                            .value as Rule['severity'],
                                                    })
                                                }
                                                aria-label={`${rule.name} severity`}
                                                className="w-24"
                                            >
                                                <NativeSelectOption value="block">
                                                    Block
                                                </NativeSelectOption>
                                                <NativeSelectOption value="warn">
                                                    Warn
                                                </NativeSelectOption>
                                            </NativeSelect>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>

                    <TabsContent value="builder">
                        <RuleBuilder
                            initial={customRules}
                            editable={editable}
                        />
                    </TabsContent>

                    <TabsContent value="shifts">
                        <Card className="gap-0 py-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="ps-4">
                                            Shift
                                        </TableHead>
                                        <TableHead>Time</TableHead>
                                        <TableHead className="text-end">
                                            Paid hours
                                        </TableHead>
                                        <TableHead className="pe-4 text-end">
                                            Premium
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {shiftTypes.map((s) => (
                                        <TableRow key={s.code}>
                                            <TableCell className="ps-4">
                                                <span
                                                    className={cn(
                                                        'rounded-md px-2 py-0.5 text-xs font-medium',
                                                        shiftStyles[s.code],
                                                    )}
                                                >
                                                    {s.name}
                                                </span>
                                            </TableCell>
                                            <TableCell className="tabular-nums">
                                                {s.start}–{s.end}
                                            </TableCell>
                                            <TableCell className="text-end tabular-nums">
                                                {hours(s.hours)}
                                            </TableCell>
                                            <TableCell className="pe-4 text-end tabular-nums">
                                                {shiftPremiums[s.code]
                                                    ? `+${shiftPremiums[s.code]}%`
                                                    : '–'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>
                    </TabsContent>

                    <TabsContent
                        value="templates"
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    >
                        {industries.map((i) => {
                            const active = i.value === industry.value;

                            return (
                                <Card
                                    key={i.value}
                                    className={cn(
                                        active && 'ring-2 ring-primary',
                                    )}
                                >
                                    <CardHeader>
                                        <CardTitle>{i.label}</CardTitle>
                                        <CardDescription>
                                            {i.summary}
                                        </CardDescription>
                                        <CardAction>
                                            {active ? (
                                                <StatusBadge tone="success">
                                                    <Check />
                                                    In use
                                                </StatusBadge>
                                            ) : (
                                                can('industry.switch') && (
                                                    <Button
                                                        size="xs"
                                                        variant="outline"
                                                        onClick={() =>
                                                            switchIndustry(
                                                                i.value,
                                                            )
                                                        }
                                                    >
                                                        Use
                                                    </Button>
                                                )
                                            )}
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="text-xs text-muted-foreground">
                                        Measures: {i.output}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}

Rules.layout = {
    breadcrumbs: [{ title: 'Rules & templates', href: rulesRoute() }],
};
