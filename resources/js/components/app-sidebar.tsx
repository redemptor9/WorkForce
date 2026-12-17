import { Link } from '@inertiajs/react';
import {
    BadgeDollarSign,
    Building2,
    CalendarDays,
    CalendarRange,
    ChartNoAxesColumnIncreasing,
    Clock,
    LayoutGrid,
    MessageSquareText,
    SlidersHorizontal,
    Users,
} from 'lucide-react';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useWorkspace } from '@/hooks/use-workspace';
import { attendance, dashboard, leave, people, schedule } from '@/routes';
import type { NavItem } from '@/types';

/** Modules on the roadmap, shown so the shape of the product is visible. */
const upcoming = [
    { title: 'Output', icon: ChartNoAxesColumnIncreasing },
    { title: 'Pay & commission', icon: BadgeDollarSign },
    { title: 'Messages', icon: MessageSquareText },
    { title: 'Rules & templates', icon: SlidersHorizontal },
];

export function AppSidebar() {
    const { can, isSelfService, organisation, site, template } = useWorkspace();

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

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            render={<Link href={dashboard()} prefetch />}
                        >
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                <Building2 className="size-4" aria-hidden />
                            </div>
                            <div className="grid flex-1 text-start text-sm leading-tight">
                                <span className="truncate font-semibold">
                                    {organisation}
                                </span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {site} · {template}
                                </span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items.filter((i) => can(i.ability))} />

                {!isSelfService && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Coming next</SidebarGroupLabel>
                        <SidebarMenu>
                            {upcoming.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        disabled
                                        aria-disabled
                                        tooltip={{
                                            children: `${item.title} (coming next)`,
                                        }}
                                        className="opacity-60"
                                    >
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </SidebarMenuButton>
                                    <SidebarMenuBadge className="text-[10px] text-muted-foreground">
                                        Soon
                                    </SidebarMenuBadge>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
