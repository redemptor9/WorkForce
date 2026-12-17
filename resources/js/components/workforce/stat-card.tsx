import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const tones = {
    default: 'bg-muted text-muted-foreground',
    good: 'bg-success/12 text-success',
    warn: 'bg-warning/15 text-warning-foreground dark:text-warning',
    bad: 'bg-destructive/10 text-destructive',
};

export function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    tone = 'default',
    children,
}: {
    label: string;
    value: React.ReactNode;
    hint?: React.ReactNode;
    icon?: LucideIcon;
    tone?: keyof typeof tones;
    children?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs">
            <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                {Icon && (
                    <span
                        className={cn(
                            'flex size-7 items-center justify-center rounded-lg',
                            tones[tone],
                        )}
                    >
                        <Icon className="size-3.5" aria-hidden />
                    </span>
                )}
                {label}
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-[28px] leading-none font-semibold tracking-tight tabular-nums">
                    {value}
                </span>
                {hint && (
                    <span
                        className={cn(
                            'rounded-full px-1.5 py-0.5 text-[11px] font-medium',
                            tones[tone],
                        )}
                    >
                        {hint}
                    </span>
                )}
            </div>
            {children}
        </div>
    );
}
