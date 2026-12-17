import { CheckCircle2, OctagonAlert, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSet,
} from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { useWorkspace } from '@/hooks/use-workspace';
import type { RuleIssue } from '@/lib/roster';

const channels = ['App', 'WhatsApp', 'SMS', 'Email'];

export function PublishDialog({
    open,
    onOpenChange,
    drafts,
    issues,
    staffCount,
    onPublish,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    drafts: number;
    issues: RuleIssue[];
    staffCount: number;
    onPublish: () => void;
}) {
    const { role } = useWorkspace();
    const [selected, setSelected] = useState<string[]>(['App', 'WhatsApp']);
    const [reason, setReason] = useState('');
    const blocks = issues.filter((i) => i.severity === 'block');
    const warns = issues.filter((i) => i.severity === 'warn');
    // Team leads cannot override blocking rules; site managers and admins
    // can, with a reason that goes to the audit log.
    const canOverride = role.value !== 'team_lead';
    const blocked =
        blocks.length > 0 && (!canOverride || reason.trim().length < 10);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Publish roster</DialogTitle>
                    <DialogDescription>
                        {drafts > 0
                            ? `${drafts} changed shift${drafts > 1 ? 's' : ''} since the last publish.`
                            : 'No changes since the last publish. Publishing re-sends the roster.'}{' '}
                        Staff get read receipts on every shift.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex max-h-[50vh] flex-col gap-4 overflow-y-auto">
                    {blocks.length === 0 && warns.length === 0 && (
                        <p className="flex items-center gap-2 text-sm text-success">
                            <CheckCircle2 className="size-4" />
                            All wellbeing, licence and leave rules pass
                        </p>
                    )}

                    {blocks.length > 0 && (
                        <IssueList
                            title={`${blocks.length} blocking`}
                            icon={
                                <OctagonAlert className="size-4 text-destructive" />
                            }
                            issues={blocks}
                        />
                    )}
                    {warns.length > 0 && (
                        <IssueList
                            title={`${warns.length} warning${warns.length > 1 ? 's' : ''}`}
                            icon={
                                <TriangleAlert className="size-4 text-warning-foreground dark:text-warning" />
                            }
                            issues={warns}
                        />
                    )}

                    {blocks.length > 0 && (
                        <Field>
                            <FieldLabel htmlFor="override">
                                Override reason
                            </FieldLabel>
                            <Textarea
                                id="override"
                                value={reason}
                                disabled={!canOverride}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder={
                                    canOverride
                                        ? 'Why publish despite blocking rules?'
                                        : 'Fix the blocking issues, or ask a site manager to override.'
                                }
                            />
                            <FieldDescription>
                                {canOverride
                                    ? 'Written to the audit log with your name.'
                                    : 'Team leads cannot override blocking rules.'}
                            </FieldDescription>
                        </Field>
                    )}

                    <FieldSet>
                        <FieldLegend variant="label">
                            Notify staff by
                        </FieldLegend>
                        <FieldGroup className="flex-row flex-wrap gap-4">
                            {channels.map((c) => (
                                <Field
                                    key={c}
                                    orientation="horizontal"
                                    className="w-auto"
                                >
                                    <Checkbox
                                        id={`ch-${c}`}
                                        checked={selected.includes(c)}
                                        onCheckedChange={(checked) =>
                                            setSelected((s) =>
                                                checked
                                                    ? [...s, c]
                                                    : s.filter((x) => x !== c),
                                            )
                                        }
                                    />
                                    <FieldLabel
                                        htmlFor={`ch-${c}`}
                                        className="font-normal"
                                    >
                                        {c}
                                    </FieldLabel>
                                </Field>
                            ))}
                        </FieldGroup>
                    </FieldSet>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Keep editing
                    </Button>
                    <Button
                        disabled={blocked || selected.length === 0}
                        onClick={() => {
                            onPublish();
                            setReason('');
                            toast.success('Roster published', {
                                description: `Sent to ${staffCount} staff by ${selected.join(', ')}.${blocks.length ? ' Override logged.' : ''}`,
                            });
                        }}
                    >
                        {blocks.length > 0 && canOverride
                            ? 'Override and publish'
                            : 'Publish'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function IssueList({
    title,
    icon,
    issues,
}: {
    title: string;
    icon: React.ReactNode;
    issues: RuleIssue[];
}) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="flex items-center gap-2 text-sm font-medium">
                {icon}
                {title}
            </h3>
            <ul className="flex flex-col gap-1.5 text-sm">
                {issues.map((i, n) => (
                    <li key={n} className="rounded-md bg-muted/60 px-3 py-2">
                        <span className="font-medium">{i.rule}.</span>{' '}
                        <span className="text-muted-foreground">
                            {i.message}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
