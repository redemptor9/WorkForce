import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'muted';

const tones: Record<Tone, string> = {
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/15 text-warning-foreground dark:text-warning',
    danger: 'bg-destructive/10 text-destructive',
    info: 'bg-info/10 text-info',
    muted: 'bg-muted text-muted-foreground',
};

export function StatusBadge({
    tone,
    children,
    className,
}: {
    tone: Tone;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <Badge variant="ghost" className={cn(tones[tone], className)}>
            {children}
        </Badge>
    );
}
