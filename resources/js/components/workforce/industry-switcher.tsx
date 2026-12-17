import { router } from '@inertiajs/react';
import { Building2, ChevronsUpDown } from 'lucide-react';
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
import { industry as industryRoute } from '@/routes/demo';

export function switchIndustry(value: string) {
    router.post(
        industryRoute.url(),
        { industry: value },
        { preserveScroll: true },
    );
}

/** Lets a super admin or organisation admin run the demo as any industry. */
export function IndustrySwitcher() {
    const { industry, industries, can } = useWorkspace();

    if (!can('industry.switch')) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        data-test="industry-switcher"
                    />
                }
            >
                <Building2 className="size-4" aria-hidden />
                <span className="hidden font-medium md:inline">
                    {industry.label}
                </span>
                <ChevronsUpDown className="size-3.5 opacity-60" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="max-h-[70svh] w-72 overflow-y-auto"
            >
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Industry template</DropdownMenuLabel>
                    <DropdownMenuRadioGroup
                        value={industry.value}
                        onValueChange={switchIndustry}
                    >
                        {industries.map((i) => (
                            <DropdownMenuRadioItem
                                key={i.value}
                                value={i.value}
                                className="items-start"
                            >
                                <div className="flex flex-col">
                                    <span>{i.label}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {i.output}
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
