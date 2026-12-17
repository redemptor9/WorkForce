import type { Auth } from '@/types/auth';
import type { Workspace } from '@/types/workforce';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            workspace: Workspace;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
