import { shiftStyles } from '@/lib/roster';
import { cn } from '@/lib/utils';
import type { ShiftType } from '@/types';

export function ShiftChip({
    type,
    className,
    compact = false,
}: {
    type: ShiftType;
    className?: string;
    compact?: boolean;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
                shiftStyles[type.code],
                className,
            )}
        >
            {type.name}
            {!compact && (
                <span className="font-normal tabular-nums opacity-80">
                    {type.start}–{type.end}
                </span>
            )}
        </span>
    );
}
