import { router } from '@inertiajs/react';
import { ChevronsUpDown, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkspace } from '@/hooks/use-workspace';
import { role as roleRoute } from '@/routes/demo';

/**
 * Demo-only: lets a reviewer see each built-in role's navigation and data
 * scope from one account. Real accounts get their role from membership.
 */
export function RoleSwitcher() {
    const { role, roles } = useWorkspace();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        data-test="role-switcher"
                    />
                }
            >
                <UserCog className="size-4" aria-hidden />
                <span className="hidden text-muted-foreground sm:inline">
                    Viewing as
                </span>
                <span className="font-medium">{role.label}</span>
                <ChevronsUpDown className="size-3.5 opacity-60" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>
                        Demo: switch role to preview access
                    </DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                        value={role.value}
                        onValueChange={(value) =>
                            router.post(
                                roleRoute.url(),
                                { role: value },
                                { preserveScroll: true },
                            )
                        }
                    >
                        {roles.map((r) => (
                            <DropdownMenuRadioItem
                                key={r.value}
                                value={r.value}
                                className="items-start"
                            >
                                <div className="flex flex-col">
                                    <span>{r.label}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {r.scope}
                                    </span>
                                </div>
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
