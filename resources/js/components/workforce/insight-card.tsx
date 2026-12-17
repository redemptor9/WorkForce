import {
    CalendarClock,
    HeartPulse,
    Sparkles,
    TrendingUp,
    UserRoundCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { PersonAvatar } from '@/components/workforce/person';
import { cn } from '@/lib/utils';
import type { Employee, Insight } from '@/types';

const kinds = {
    cover: { icon: UserRoundCheck, tint: 'bg-chart-1/12 text-chart-1' },
    wellbeing: { icon: HeartPulse, tint: 'bg-chart-5/12 text-chart-5' },
    leave: { icon: CalendarClock, tint: 'bg-chart-4/12 text-chart-4' },
    forecast: { icon: TrendingUp, tint: 'bg-chart-2/12 text-chart-2' },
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
    const kind = kinds[insight.kind];
    const byId = new Map(employees.map((e) => [e.id, e]));

    return (
        <div
            className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted/50',
                className,
            )}
        >
            <div
                className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg',
                    kind.tint,
                )}
            >
                <kind.icon className="size-4" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">
                    {insight.title}
                </div>
                <div className="truncate text-[13px] text-muted-foreground">
                    {insight.summary}
                </div>
            </div>

            <Button
                size="sm"
                variant="outline"
                onClick={() => {
                    toast.success(insight.action, {
                        description: 'Done. Undo within 10 minutes.',
                    });
                    onDone?.(insight.id);
                }}
            >
                {insight.action}
            </Button>
            <Popover>
                <PopoverTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Why this suggestion"
                        />
                    }
                >
                    <Sparkles className="text-primary" />
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 gap-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Why</span>
                        <span>
                            {Math.round(insight.confidence * 100)}% sure
                        </span>
                    </div>
                    <ul className="flex flex-col gap-1.5 text-sm">
                        {insight.why.map((w) => (
                            <li key={w} className="flex gap-2">
                                <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                                {w}
                            </li>
                        ))}
                    </ul>
                    {insight.candidates.length > 0 && (
                        <div className="flex flex-col gap-1 border-t pt-3">
                            {insight.candidates.map((c) => {
                                const e = byId.get(c.employeeId);

                                return e ? (
                                    <div
                                        key={c.employeeId}
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        <PersonAvatar
                                            employee={e}
                                            className="size-6"
                                        />
                                        <span className="flex-1 truncate">
                                            {e.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground tabular-nums">
                                            {c.score}
                                        </span>
                                    </div>
                                ) : null;
                            })}
                        </div>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}
