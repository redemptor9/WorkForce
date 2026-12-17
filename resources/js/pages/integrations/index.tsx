import { Head } from '@inertiajs/react';
import { Check, Plug } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/workforce/page-header';
import { StatusBadge } from '@/components/workforce/status-badge';
import { initials } from '@/lib/format';
import { integrations as integrationsRoute } from '@/routes';
import type { Integration } from '@/types';

export default function Integrations({
    integrations,
}: {
    integrations: Integration[];
}) {
    const [connected, setConnected] = useState(
        integrations.filter((i) => i.connected).map((i) => i.id),
    );
    const categories = [...new Set(integrations.map((i) => i.category))];

    const toggle = (i: Integration) => {
        const on = connected.includes(i.id);
        setConnected((c) => (on ? c.filter((x) => x !== i.id) : [...c, i.id]));
        toast.success(on ? `${i.name} disconnected` : `${i.name} connected`);
    };

    return (
        <>
            <Head title="Integrations" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Integrations"
                    description={`${connected.length} of ${integrations.length} connected`}
                />

                {categories.map((category) => (
                    <section key={category} className="flex flex-col gap-3">
                        <h2 className="text-sm font-medium text-muted-foreground">
                            {category}
                        </h2>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {integrations
                                .filter((i) => i.category === category)
                                .map((i) => {
                                    const on = connected.includes(i.id);

                                    return (
                                        <Card
                                            key={i.id}
                                            className="flex-row items-center gap-3 px-4 py-3"
                                        >
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
                                                {initials(i.name)}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 text-sm font-medium">
                                                    {i.name}
                                                    {on && (
                                                        <StatusBadge tone="success">
                                                            <Check />
                                                            On
                                                        </StatusBadge>
                                                    )}
                                                </div>
                                                <div className="truncate text-xs text-muted-foreground">
                                                    {i.summary}
                                                </div>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant={
                                                    on ? 'ghost' : 'outline'
                                                }
                                                onClick={() => toggle(i)}
                                            >
                                                {on ? (
                                                    'Disconnect'
                                                ) : (
                                                    <>
                                                        <Plug />
                                                        Connect
                                                    </>
                                                )}
                                            </Button>
                                        </Card>
                                    );
                                })}
                        </div>
                    </section>
                ))}
            </div>
        </>
    );
}

Integrations.layout = {
    breadcrumbs: [{ title: 'Integrations', href: integrationsRoute() }],
};
