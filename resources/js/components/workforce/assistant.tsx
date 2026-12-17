import { ArrowUp, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { useWorkspace } from '@/hooks/use-workspace';

type Turn = { q: string; a: string; why?: string[] };

// Canned answers until the assistant is connected to the real API.
const answers: { match: RegExp; a: string; why: string[] }[] = [
    {
        match: /budget|cost|over/i,
        a: 'Wednesday costs the most this week. The census forecast rose to 31 patients and 5 nurses are rostered on days, one above the 1:8 ratio. Esther Wairimu’s day shift also breaks the 11 h rest rule. Moving it to Friday clears the breach and saves about KES 7,100.',
        why: ['Forecast census 31', 'Ratio 1:8 on days', 'Rest rule 11 h'],
    },
    {
        match: /cover|tonight|sick|replace/i,
        a: 'Halima Abdi is the best match to cover Kevin’s day shift: BLS certified, 36 h rested and no overtime cost. Peter Otieno (agency) is next.',
        why: [
            'Certified for the role',
            '11 h rest rule met',
            'Lowest overtime cost',
        ],
    },
    {
        match: /off|leave|friday|holiday/i,
        a: 'Not without cover. Grace is on the Friday night shift, which is already one nurse short, so it would drop to 1 of 3. Samuel Kamau is free, rested and would take it with no overtime. Grace has 11.1 days of annual leave left.',
        why: [
            'Friday night needs 3 nurses (1:12)',
            '2 rostered today',
            'Annual balance 11.1 days',
        ],
    },
];

const suggestions = [
    'Why is Wednesday so expensive?',
    'Who can cover Kevin’s shift today?',
    'Can Grace take Friday off?',
];

export function Assistant() {
    const { t } = useWorkspace();
    const [turns, setTurns] = useState<Turn[]>([]);
    const [value, setValue] = useState('');
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((o) => !o);
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const ask = (q: string) => {
        if (!q.trim()) {
            return;
        }

        const hit = answers.find((x) => x.match.test(q));
        setTurns((prev) => [
            ...prev,
            hit
                ? { q, a: t(hit.a), why: hit.why.map(t) }
                : {
                      q,
                      a: t(
                          'I can answer questions about shifts, cover, leave and labour cost for Ward 4B. Try one of the suggestions.',
                      ),
                  },
        ]);
        setValue('');
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2 text-muted-foreground"
                    />
                }
            >
                <Sparkles className="size-4 text-primary" aria-hidden />
                <span className="hidden md:inline">Ask anything</span>
                <Kbd className="hidden md:inline-flex">⌘K</Kbd>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Ask WorkForce</DialogTitle>
                    <DialogDescription>
                        Plain-language questions about shifts, leave and cost.
                        Also on WhatsApp, SMS and USSD.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex max-h-80 flex-col gap-4 overflow-y-auto">
                    {turns.length === 0 && (
                        <div className="flex flex-wrap gap-2">
                            {suggestions.map((s) => (
                                <Button
                                    key={s}
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => ask(s)}
                                >
                                    {s}
                                </Button>
                            ))}
                        </div>
                    )}
                    {turns.map((t, i) => (
                        <div key={i} className="flex flex-col gap-2">
                            <div className="ms-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                                {t.q}
                            </div>
                            <div className="max-w-[90%] rounded-lg bg-muted px-3 py-2 text-sm">
                                {t.a}
                                {t.why && (
                                    <div className="mt-2 text-xs text-muted-foreground">
                                        Based on: {t.why.join(' · ')}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        ask(value);
                    }}
                >
                    <Input
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder="Ask about shifts, cover, leave…"
                        aria-label="Question"
                    />
                    <Button type="submit" size="icon" aria-label="Ask">
                        <ArrowUp />
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
