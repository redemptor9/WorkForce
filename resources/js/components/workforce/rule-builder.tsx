import { FlaskConical, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Switch } from '@/components/ui/switch';
import { useWorkspace } from '@/hooks/use-workspace';
import { money } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CustomRule } from '@/types';

const whens = [
    'shift ends after',
    'shift starts before',
    'overtime exceeds',
    'leave is requested',
    'a shift is swapped',
];
const ifs = [
    'role is',
    'employee type is',
    'site is',
    'cover drops below',
    'always',
];
const thens = [
    'pay premium',
    'require rest',
    'need approval from',
    'block it',
    'notify',
];

function Token({ children }: { children: React.ReactNode }) {
    return (
        <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary">
            {children}
        </span>
    );
}

/** A small deterministic stand-in for replaying a rule on last month's data. */
function sandbox(rule: Omit<CustomRule, 'id' | 'enabled'>) {
    const text = JSON.stringify(rule);
    let seed = 7;

    for (let i = 0; i < text.length; i++) {
        seed = (seed * 31 + text.charCodeAt(i)) % 9973;
    }

    return {
        shifts: 12 + (seed % 40),
        cost: rule.action === 'pay premium' ? 8000 + (seed % 20) * 1100 : 0,
        conflicts: seed % 4,
    };
}

export function RuleBuilder({
    initial,
    editable,
}: {
    initial: CustomRule[];
    editable: boolean;
}) {
    const { t } = useWorkspace();
    const [rules, setRules] = useState(initial);
    const [draft, setDraft] = useState({
        when: whens[0],
        whenValue: '22:00',
        if: ifs[0],
        ifValue: t('Registered Nurse'),
        action: thens[0],
        actionValue: '1.5×',
    });
    const [result, setResult] = useState<ReturnType<typeof sandbox> | null>(
        null,
    );
    const set = (patch: Partial<typeof draft>) => {
        setDraft((d) => ({ ...d, ...patch }));
        setResult(null);
    };

    return (
        <div className="flex flex-col gap-4">
            <Card className="gap-0 py-0">
                <CardContent className="flex flex-col divide-y px-0">
                    {rules.map((r) => (
                        <div
                            key={r.id}
                            className={cn(
                                'flex items-center gap-3 px-4 py-3 text-sm',
                                !r.enabled && 'opacity-60',
                            )}
                        >
                            <Switch
                                checked={r.enabled}
                                disabled={!editable}
                                aria-label={`Rule ${r.id}`}
                                onCheckedChange={(enabled) =>
                                    setRules((rs) =>
                                        rs.map((x) =>
                                            x.id === r.id
                                                ? { ...x, enabled }
                                                : x,
                                        ),
                                    )
                                }
                            />
                            <p className="flex flex-wrap items-center gap-1.5 leading-7">
                                When{' '}
                                <Token>
                                    {r.when} {r.whenValue}
                                </Token>
                                {r.if !== 'always' && (
                                    <>
                                        if{' '}
                                        <Token>
                                            {r.if} {r.ifValue}
                                        </Token>
                                    </>
                                )}
                                then{' '}
                                <Token>
                                    {r.action} {r.actionValue}
                                </Token>
                            </p>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {editable && (
                <Card>
                    <CardHeader>
                        <CardTitle>New rule</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {(
                            [
                                ['When', 'when', 'whenValue', whens],
                                ['If', 'if', 'ifValue', ifs],
                                ['Then', 'action', 'actionValue', thens],
                            ] as const
                        ).map(([label, key, valueKey, options]) => (
                            <div
                                key={key}
                                className="grid grid-cols-[3rem_1fr_1fr] items-center gap-2"
                            >
                                <span className="text-sm text-muted-foreground">
                                    {label}
                                </span>
                                <NativeSelect
                                    value={draft[key]}
                                    onChange={(e) =>
                                        set({ [key]: e.target.value })
                                    }
                                    aria-label={label}
                                    className="w-full"
                                >
                                    {options.map((o) => (
                                        <NativeSelectOption key={o} value={o}>
                                            {o}
                                        </NativeSelectOption>
                                    ))}
                                </NativeSelect>
                                <Input
                                    value={draft[valueKey]}
                                    onChange={(e) =>
                                        set({ [valueKey]: e.target.value })
                                    }
                                    aria-label={`${label} value`}
                                    disabled={
                                        draft[key] === 'always' ||
                                        draft[key] === 'block it'
                                    }
                                />
                            </div>
                        ))}

                        {result && (
                            <div className="rounded-lg bg-muted/50 p-3 text-sm">
                                On last month&apos;s roster this would change{' '}
                                <strong>{result.shifts} shifts</strong>
                                {result.cost > 0 && (
                                    <>
                                        , add{' '}
                                        <strong>{money(result.cost)}</strong> in
                                        pay
                                    </>
                                )}
                                {result.conflicts > 0 ? (
                                    <>
                                        , and clash with{' '}
                                        <strong>{result.conflicts}</strong>{' '}
                                        existing rules.
                                    </>
                                ) : (
                                    ', with no clashes.'
                                )}
                            </div>
                        )}

                        <div className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setResult(sandbox(draft))}
                            >
                                <FlaskConical />
                                Test on last month
                            </Button>
                            <Button
                                onClick={() => {
                                    setRules((rs) => [
                                        ...rs,
                                        {
                                            ...draft,
                                            id: Date.now(),
                                            enabled: true,
                                        },
                                    ]);
                                    setResult(null);
                                    toast.success('Rule added', {
                                        description:
                                            'It applies from the next roster you publish.',
                                    });
                                }}
                            >
                                <Plus />
                                Add rule
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
