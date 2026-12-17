import { useWorkspace } from '@/hooks/use-workspace';
import { ArrowLeftRight, Info, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Person } from '@/components/workforce/person';
import { ShiftChip } from '@/components/workforce/shift-chip';
import { formatDate, money } from '@/lib/format';
import { shiftCost, typeMap } from '@/lib/roster';
import type { RuleIssue } from '@/lib/roster';
import type { Employee, Roster, Shift, ShiftType } from '@/types';

export function ShiftSheet({
    shift,
    employees,
    roster,
    shiftTypes,
    issues,
    editable,
    isOwn,
    onClose,
    onChange,
    onRemove,
}: {
    shift: Shift | null;
    employees: Employee[];
    roster: Roster;
    shiftTypes: ShiftType[];
    issues: RuleIssue[];
    editable: boolean;
    isOwn: boolean;
    onClose: () => void;
    onChange: (patch: Partial<Shift>) => void;
    onRemove: () => void;
}) {
    const { team, template } = useWorkspace();
    const types = typeMap(shiftTypes);
    const employee = employees.find((e) => e.id === shift?.employeeId);
    const type = shift ? types[shift.type] : null;

    return (
        <Sheet open={shift !== null} onOpenChange={(o) => !o && onClose()}>
            <SheetContent className="w-full sm:max-w-md">
                {shift && type && (
                    <>
                        <SheetHeader>
                            <SheetTitle>
                                {formatDate(shift.date, {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                })}
                            </SheetTitle>
                            <SheetDescription>
                                {team} ·{' '}
                                {shift.status === 'draft'
                                    ? 'Draft'
                                    : 'Published, read by staff'}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex flex-col gap-5 overflow-y-auto px-4">
                            <div className="flex items-center justify-between">
                                {employee && <Person employee={employee} />}
                                <ShiftChip type={type} />
                            </div>

                            {editable && (
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel>Shift</FieldLabel>
                                        <Select
                                            value={shift.type}
                                            items={shiftTypes.map((t) => ({
                                                value: t.code,
                                                label: `${t.name} ${t.start}–${t.end}`,
                                            }))}
                                            onValueChange={(v) =>
                                                v &&
                                                onChange({
                                                    type: v as Shift['type'],
                                                })
                                            }
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {shiftTypes.map((t) => (
                                                    <SelectItem
                                                        key={t.code}
                                                        value={t.code}
                                                    >
                                                        {t.name} {t.start}–
                                                        {t.end}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <Field>
                                        <FieldLabel>Assigned to</FieldLabel>
                                        <Select
                                            value={String(shift.employeeId)}
                                            items={employees.map((e) => ({
                                                value: String(e.id),
                                                label: `${e.name} · ${e.grade}`,
                                            }))}
                                            onValueChange={(v) =>
                                                v &&
                                                onChange({
                                                    employeeId: Number(v),
                                                })
                                            }
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {employees.map((e) => (
                                                    <SelectItem
                                                        key={e.id}
                                                        value={String(e.id)}
                                                    >
                                                        {e.name} · {e.grade}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                </FieldGroup>
                            )}

                            {editable && employee && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Cost
                                    </span>
                                    <span className="tabular-nums">
                                        {money(
                                            shiftCost(
                                                shift,
                                                employee,
                                                roster,
                                                shiftTypes,
                                            ),
                                        )}
                                    </span>
                                </div>
                            )}

                            <Separator />

                            <section className="flex flex-col gap-2">
                                <h3 className="text-sm font-medium">
                                    Rule checks
                                </h3>
                                {issues.length === 0 ? (
                                    <p className="flex items-center gap-2 text-sm text-success">
                                        <ShieldCheck className="size-4" />
                                        Licence, rest, leave and hours rules all
                                        pass
                                    </p>
                                ) : (
                                    issues.map((i) => (
                                        <div
                                            key={i.rule}
                                            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"
                                        >
                                            <div className="font-medium">
                                                {i.rule}
                                            </div>
                                            <div className="text-muted-foreground">
                                                {i.message}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </section>

                            <section className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-1.5 text-sm font-medium">
                                    <Info className="size-4" />
                                    Why this assignment
                                </h3>
                                <ul className="flex flex-col gap-1 border-s-2 border-primary/30 ps-3 text-sm text-muted-foreground">
                                    <li>
                                        Pattern: 2 days, 2 nights, 3 off (
                                        {template} template)
                                    </li>
                                    <li>
                                        {employee?.grade} counts towards the 1:
                                        {roster.rules.dayRatio} day ratio
                                    </li>
                                    <li>Matches stated availability</li>
                                    <li>Set by: Mary Achieng, 9 Dec</li>
                                </ul>
                            </section>
                        </div>

                        <SheetFooter>
                            {editable ? (
                                <Button
                                    variant="destructive"
                                    onClick={() => {
                                        onRemove();
                                        toast('Shift removed', {
                                            description:
                                                'The gap now shows in the cover rows.',
                                        });
                                    }}
                                >
                                    <Trash2 />
                                    Remove shift
                                </Button>
                            ) : isOwn ? (
                                <Button
                                    onClick={() => {
                                        toast.success('Swap request sent', {
                                            description:
                                                'Offered to qualified colleagues. Your team lead approves the swap.',
                                        });
                                        onClose();
                                    }}
                                >
                                    <ArrowLeftRight />
                                    Request a swap
                                </Button>
                            ) : null}
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
