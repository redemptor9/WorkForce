import { StatusBadge } from '@/components/workforce/status-badge';
import type { Tone } from '@/components/workforce/status-badge';
import type { AttendanceRow } from '@/types';

const map: Record<AttendanceRow['status'], { tone: Tone; label: string }> = {
    on_time: { tone: 'success', label: 'On time' },
    late: { tone: 'warning', label: 'Late' },
    missed: { tone: 'danger', label: 'No clock-in' },
    flagged: { tone: 'danger', label: 'Check punch' },
    upcoming: { tone: 'muted', label: 'Starts later' },
};

export function AttendanceStatus({ row }: { row: AttendanceRow }) {
    const s = map[row.status];

    return (
        <StatusBadge tone={s.tone}>
            {s.label}
            {row.in && row.status !== 'flagged' ? ` · ${row.in}` : ''}
        </StatusBadge>
    );
}
