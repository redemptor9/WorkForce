import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Employee } from '@/types';

const tones = [
    'bg-chart-1/15 text-chart-1',
    'bg-chart-2/15 text-chart-2',
    'bg-chart-3/20 text-chart-3',
    'bg-chart-4/15 text-chart-4',
    'bg-chart-5/15 text-chart-5',
];

export function PersonAvatar({
    employee,
    className,
}: {
    employee: Pick<Employee, 'id' | 'name'>;
    className?: string;
}) {
    return (
        <Avatar className={cn('size-8', className)}>
            <AvatarFallback
                className={cn(
                    'text-xs font-medium',
                    tones[employee.id % tones.length],
                )}
            >
                {initials(employee.name)}
            </AvatarFallback>
        </Avatar>
    );
}

export function Person({
    employee,
    detail,
    className,
}: {
    employee: Pick<Employee, 'id' | 'name' | 'role'>;
    detail?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('flex min-w-0 items-center gap-2.5', className)}>
            <PersonAvatar employee={employee} />
            <div className="min-w-0">
                <div className="truncate text-sm font-medium">
                    {employee.name}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                    {detail ?? employee.role}
                </div>
            </div>
        </div>
    );
}
