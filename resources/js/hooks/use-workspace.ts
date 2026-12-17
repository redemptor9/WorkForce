import { usePage } from '@inertiajs/react';
import { translate } from '@/lib/vocabulary';

export function useWorkspace() {
    const { workspace } = usePage().props;

    return {
        ...workspace,
        can: (ability: string) => workspace.abilities.includes(ability),
        t: (text: string) => translate(text, workspace.vocabulary),
        isSelfService:
            workspace.role.value === 'employee' ||
            workspace.role.value === 'contractor',
    };
}
