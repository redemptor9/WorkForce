import { Head } from '@inertiajs/react';
import {
    ArrowLeftRight,
    Check,
    Hash,
    Megaphone,
    SendHorizontal,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/workforce/page-header';
import { PersonAvatar } from '@/components/workforce/person';
import { StatusBadge } from '@/components/workforce/status-badge';
import { useWorkspace } from '@/hooks/use-workspace';
import { daysBetween } from '@/lib/format';
import { cn } from '@/lib/utils';
import { messages as messagesRoute } from '@/routes';
import type { Channel, Employee, Message } from '@/types';

type Props = {
    employees: Employee[];
    selfId: number;
    channels: Channel[];
    messages: Message[];
};

function when(at: string, today: string): string {
    const [date, time] = at.split(' ');
    const ago = daysBetween(date, today);

    if (ago === 0) {
        return time;
    }

    return ago === 1 ? `Yesterday ${time}` : `${ago} days ago`;
}

export default function Messages({
    employees,
    selfId,
    channels,
    messages: initial,
}: Props) {
    const { today, isSelfService } = useWorkspace();
    const [active, setActive] = useState(channels[1]?.id ?? channels[0].id);
    const [messages, setMessages] = useState(initial);
    const [read, setRead] = useState<string[]>([active]);
    const [acked, setAcked] = useState<number[]>([]);
    const [taken, setTaken] = useState<number[]>([]);
    const [draft, setDraft] = useState('');
    const bottom = useRef<HTMLDivElement>(null);

    const channel = channels.find((c) => c.id === active)!;
    const thread = messages.filter((m) => m.channel === active);
    const canPost = channel.kind !== 'announcement' || !isSelfService;

    useEffect(() => {
        bottom.current?.scrollIntoView({ block: 'end' });
    }, [active, thread.length]);

    const open = (id: string) => {
        setActive(id);
        setRead((r) => (r.includes(id) ? r : [...r, id]));
    };

    const send = () => {
        const body = draft.trim();

        if (!body) {
            return;
        }

        const now = new Date();
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        setMessages((m) => [
            ...m,
            {
                id: Date.now(),
                channel: active,
                authorId: selfId,
                body,
                at: `${today} ${time}`,
                ack:
                    channel.kind === 'announcement'
                        ? { required: true, done: 0, of: channel.members }
                        : undefined,
            },
        ]);
        setDraft('');
    };

    return (
        <>
            <Head title="Messages" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader title="Messages" />

                <Card className="grid min-h-[560px] grid-cols-1 gap-0 overflow-hidden py-0 md:h-[calc(100svh-12rem)] md:grid-cols-[240px_1fr]">
                    <nav className="flex gap-1 overflow-x-auto border-b p-2 md:flex-col md:border-e md:border-b-0">
                        {channels.map((c) => {
                            const Icon =
                                c.kind === 'announcement' ? Megaphone : Hash;
                            const unread = read.includes(c.id) ? 0 : c.unread;

                            return (
                                <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => open(c.id)}
                                    className={cn(
                                        'flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-start text-sm transition-colors hover:bg-muted',
                                        c.id === active &&
                                            'bg-muted font-medium',
                                    )}
                                >
                                    <Icon
                                        className="size-4 text-muted-foreground"
                                        aria-hidden
                                    />
                                    <span className="flex-1 truncate">
                                        {c.name}
                                    </span>
                                    {unread > 0 && (
                                        <span className="rounded-full bg-primary px-1.5 text-[11px] font-medium text-primary-foreground tabular-nums">
                                            {unread}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    <section className="flex min-h-0 min-w-0 flex-col">
                        <header className="flex items-center gap-2 border-b px-4 py-3">
                            <span className="font-medium">{channel.name}</span>
                            <span className="text-xs text-muted-foreground">
                                {channel.members} members
                            </span>
                        </header>

                        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                            {thread.map((m) => {
                                const author = employees.find(
                                    (e) => e.id === m.authorId,
                                );
                                const name =
                                    author?.name ?? m.author ?? 'System';
                                const mine = m.authorId === selfId;
                                const hasAcked = acked.includes(m.id);

                                return (
                                    <div key={m.id} className="flex gap-3">
                                        <PersonAvatar
                                            employee={{
                                                id: m.authorId ?? 0,
                                                name,
                                            }}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-sm font-medium">
                                                    {mine ? 'You' : name}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {when(m.at, today)}
                                                </span>
                                            </div>
                                            <p className="text-sm">{m.body}</p>

                                            {m.ack?.required && (
                                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                                    {!isSelfService || mine ? (
                                                        <span className="text-xs text-muted-foreground tabular-nums">
                                                            {m.ack.done +
                                                                (hasAcked
                                                                    ? 1
                                                                    : 0)}
                                                            /{m.ack.of} read
                                                        </span>
                                                    ) : null}
                                                    {!mine &&
                                                        (hasAcked ? (
                                                            <StatusBadge tone="success">
                                                                <Check />
                                                                Acknowledged
                                                            </StatusBadge>
                                                        ) : (
                                                            <Button
                                                                size="xs"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    setAcked(
                                                                        (a) => [
                                                                            ...a,
                                                                            m.id,
                                                                        ],
                                                                    )
                                                                }
                                                            >
                                                                Acknowledge
                                                            </Button>
                                                        ))}
                                                </div>
                                            )}

                                            {m.swap && !mine && (
                                                <div className="mt-2">
                                                    {taken.includes(m.id) ? (
                                                        <StatusBadge tone="info">
                                                            Swap requested
                                                        </StatusBadge>
                                                    ) : (
                                                        <Button
                                                            size="xs"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setTaken(
                                                                    (t) => [
                                                                        ...t,
                                                                        m.id,
                                                                    ],
                                                                );
                                                                toast.success(
                                                                    'Swap sent for approval',
                                                                    {
                                                                        description:
                                                                            'Rules are checked before your lead approves.',
                                                                    },
                                                                );
                                                            }}
                                                        >
                                                            <ArrowLeftRight />
                                                            Take this shift
                                                        </Button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={bottom} />
                        </div>

                        <form
                            className="flex gap-2 border-t p-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                send();
                            }}
                        >
                            <Input
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                disabled={!canPost}
                                placeholder={
                                    canPost
                                        ? `Message ${channel.name}`
                                        : 'Only leads can post announcements'
                                }
                                aria-label="Message"
                            />
                            <Button
                                type="submit"
                                size="icon"
                                disabled={!canPost || !draft.trim()}
                                aria-label="Send"
                            >
                                <SendHorizontal />
                            </Button>
                        </form>
                    </section>
                </Card>
            </div>
        </>
    );
}

Messages.layout = {
    breadcrumbs: [{ title: 'Messages', href: messagesRoute() }],
};
