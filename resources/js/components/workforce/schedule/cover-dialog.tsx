import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Person } from '@/components/workforce/person';
import { useWorkspace } from '@/hooks/use-workspace';
import { formatDate, money } from '@/lib/format';
import { slotLabels } from '@/lib/roster';
import type { Candidate, Slot } from '@/lib/roster';

export function CoverDialog({
    open,
    date,
    slot,
    candidates,
    onClose,
    onAssign,
}: {
    open: boolean;
    date: string;
    slot: Slot;
    candidates: Candidate[];
    onClose: () => void;
    onAssign: (employeeId: number) => void;
}) {
    const { t } = useWorkspace();
    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Find cover</DialogTitle>
                    <DialogDescription>
                        {t(slotLabels[slot])} ·{' '}
                        {formatDate(date, {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'short',
                        })}
                        . Ranked by rest, overtime cost and licence. Staff who
                        would break a rule are left out.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex max-h-96 flex-col gap-2 overflow-y-auto">
                    {candidates.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            Nobody on the team can take this without breaking a
                            rule. Post it as an open shift for the agency pool
                            or cross-site staff.
                        </p>
                    )}
                    {candidates.map((c, i) => (
                        <div
                            key={c.employee.id}
                            className="flex items-center gap-3 rounded-lg border p-3"
                        >
                            <span className="w-4 text-sm text-muted-foreground tabular-nums">
                                {i + 1}
                            </span>
                            <Person
                                employee={c.employee}
                                detail={c.reasons.join(' · ')}
                                className="flex-1"
                            />
                            <div className="flex flex-col items-end gap-1">
                                <Badge
                                    variant={i === 0 ? 'default' : 'secondary'}
                                >
                                    {c.score}
                                </Badge>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {money(c.cost)}
                                </span>
                            </div>
                            <Button
                                size="sm"
                                variant={i === 0 ? 'default' : 'outline'}
                                onClick={() => onAssign(c.employee.id)}
                            >
                                Assign
                            </Button>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
