import { Link } from '@inertiajs/react';
import {
    BadgeDollarSign,
    CalendarDays,
    Building,
    CalendarRange,
    History,
    Plug,
    TrendingUp,
    Scissors,
    ChartNoAxesColumnIncreasing,
    Clock,
    LayoutGrid,
    MessageSquareText,
    SlidersHorizontal,
    Users,
    Zap,
} from 'lucide-react';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useWorkspace } from '@/hooks/use-workspace';
import {
    attendance,
    dashboard,
    audit,
    integrations,
    leave,
    messages,
    output,
    pay,
    people,
    rules,
    forecast,
    schedule,
    services,
    tenants,
} from '@/routes';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { can, isSelfService, organisation } = useWorkspace();

    const items: (NavItem & { ability: string })[] = [
        {
            title: isSelfService ? 'My day' : 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
            ability: 'dashboard',
        },
        {
            title: isSelfService ? 'My shifts' : 'Schedule',
            href: schedule(),
            icon: CalendarDays,
            ability: 'schedule',
        },
        {
            title: 'Forecast',
            href: forecast(),
            icon: TrendingUp,
            ability: 'forecast',
        },
        {
            title: isSelfService ? 'Clock in & hours' : 'Time & attendance',
            href: attendance(),
            icon: Clock,
            ability: 'attendance',
        },
        {
            title: isSelfService ? 'My leave' : 'Leave',
            href: leave(),
            icon: CalendarRange,
            ability: 'leave',
        },
        {
            title: 'People',
            href: people(),
            icon: Users,
            ability: 'people',
        },
    ];

    const more: (NavItem & { ability: string })[] = [
        {
            title: 'Output',
            href: output(),
            icon: ChartNoAxesColumnIncreasing,
            ability: 'output',
        },
        {
            title: isSelfService ? 'My services' : 'Services & sales',
            href: services(),
            icon: Scissors,
            ability: 'services',
        },
        {
            title: 'Pay & commission',
            href: pay(),
            icon: BadgeDollarSign,
            ability: 'pay',
        },
        {
            title: 'Messages',
            href: messages(),
            icon: MessageSquareText,
            ability: 'messages',
        },
        {
            title: 'Rules & templates',
            href: rules(),
            icon: SlidersHorizontal,
            ability: 'rules',
        },
        {
            title: 'Integrations',
            href: integrations(),
            icon: Plug,
            ability: 'integrations',
        },
        {
            title: 'Audit log',
            href: audit(),
            icon: History,
            ability: 'audit',
        },
    ];

    const platform: (NavItem & { ability: string })[] = [
        {
            title: 'Tenants',
            href: tenants(),
            icon: Building,
            ability: 'tenants',
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            render={<Link href={dashboard()} prefetch />}
                        >
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-sm">
                                <Zap className="size-4" aria-hidden />
                            </div>
                            <div className="grid flex-1 text-start text-sm leading-tight">
                                <span className="truncate font-semibold">
                                    WorkForce
                                </span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {organisation}
                                </span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {isSelfService ? (
                    <NavMain
                        items={[...items, ...more].filter((i) =>
                            can(i.ability),
                        )}
                    />
                ) : (
                    <>
                        <NavMain items={items.filter((i) => can(i.ability))} />
                        <NavMain
                            label="Manage"
                            items={more.filter((i) => can(i.ability))}
                        />
                        <NavMain
                            label="Platform"
                            items={platform.filter((i) => can(i.ability))}
                        />
                    </>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
