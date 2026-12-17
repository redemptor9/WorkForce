import {
    CalendarClock,
    ChevronDown,
    HeartPulse,
    Sparkles,
    TrendingUp,
    UserRoundCheck,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { PersonAvatar } from '@/components/workforce/person';
import { cn } from '@/lib/utils';
import type { Employee, Insight } from '@/types';

const kinds = {
    cover: { icon: UserRoundCheck, label: 'Self-healing cover' },
    wellbeing: { icon: HeartPulse, label: 'Wellbeing' },
    leave: { icon: CalendarClock, label: 'Leave intelligence' },
    forecast: { icon: TrendingUp, label: 'Demand forecast' },
} as const;

export function InsightCard({
    insight,
    employees,
    onDone,
    className,
}: {
    insight: Insight;
    employees: Employee[];
    onDone?: (id: string) => void;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const kind = kinds[insight.kind];
    const byId = new Map(employees.map((e) => [e.id, e]));

    return (
        <div
            className={cn(
                'flex flex-col gap-3 rounded-xl border bg-card p-4',
                className,
            )}
        >
            <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <kind.icon className="size-4" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{kind.label}</span>
                        <span aria-hidden>·</span>
                        <span>
                            {Math.round(insight.confidence * 100)}% confidence
                        </span>
                    </div>
                    <div className="mt-0.5 font-medium">{insight.title}</div>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {insight.summary}
                    </p>
                </div>
            </div>

            {insight.candidates.length > 0 && (
                <ol className="flex flex-col gap-1.5">
                    {insight.candidates.map((c, i) => {
                        const e = byId.get(c.employeeId);

                        if (!e) {
                            return null;
                        }

                        return (
                            <li
                                key={c.employeeId}
                                className="flex items-center gap-2.5 rounded-lg bg-muted/50 px-2.5 py-1.5"
                            >
                                <span className="w-4 text-xs text-muted-foreground tabular-nums">
                                    {i + 1}
                                </span>
                                <PersonAvatar employee={e} className="size-6" />
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-sm">
                                        {e.name}
                                    </div>
                                    <div className="truncate text-xs text-muted-foreground">
                                        {c.reasons.join(' · ')}
                                    </div>
                                </div>
                                <Badge variant="secondary">{c.score}</Badge>
                            </li>
                        );
                    })}
                </ol>
            )}

            <Collapsible open={open} onOpenChange={setOpen}>
                <CollapsibleTrigger
                    render={
                        <button
                            type="button"
                            className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        />
                    }
                >
                    <Sparkles className="size-3.5" aria-hidden />
                    Why this suggestion
                    <ChevronDown
                        className={cn(
                            'size-3.5 transition-transform',
                            open && 'rotate-180',
                        )}
                        aria-hidden
                    />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <ul className="mt-2 flex flex-col gap-1 border-s-2 border-primary/30 ps-3 text-xs text-muted-foreground">
                        {insight.why.map((w) => (
                            <li key={w}>{w}</li>
                        ))}
                    </ul>
                </CollapsibleContent>
            </Collapsible>

            <div className="flex flex-wrap gap-2">
                <Button
                    size="sm"
                    onClick={() => {
                        toast.success(`${insight.action}: done`, {
                            description:
                                'Logged to the audit trail with the reasons above. Undo within 10 minutes.',
                        });
                        onDone?.(insight.id);
                    }}
                >
                    {insight.action}
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                        toast('Suggestion dismissed', {
                            description:
                                'This feedback helps tune future suggestions.',
                        });
                        onDone?.(insight.id);
                    }}
                >
                    Dismiss
                </Button>
            </div>
        </div>
    );
}
