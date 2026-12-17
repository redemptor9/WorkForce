import { usePage } from '@inertiajs/react';

export function useWorkspace() {
    const { workspace } = usePage().props;

    return {
        ...workspace,
        can: (ability: string) => workspace.abilities.includes(ability),
        isSelfService:
            workspace.role.value === 'employee' ||
            workspace.role.value === 'contractor',
    };
}
