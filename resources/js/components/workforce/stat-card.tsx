import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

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
    tone?: 'default' | 'good' | 'warn' | 'bad';
    children?: React.ReactNode;
}) {
    return (
        <Card size="sm">
            <CardContent className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                    <span>{label}</span>
                    {Icon && <Icon className="size-4" aria-hidden />}
                </div>
                <div className="text-2xl font-semibold tracking-tight tabular-nums">
                    {value}
                </div>
                {hint && (
                    <div
                        className={cn(
                            'text-xs',
                            tone === 'good' && 'text-success',
                            tone === 'warn' &&
                                'text-warning-foreground dark:text-warning',
                            tone === 'bad' && 'text-destructive',
                            tone === 'default' && 'text-muted-foreground',
                        )}
                    >
                        {hint}
                    </div>
                )}
                {children}
            </CardContent>
        </Card>
    );
}
