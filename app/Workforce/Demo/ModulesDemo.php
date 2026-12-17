<?php

namespace App\Workforce\Demo;

use Carbon\CarbonImmutable;

/**
 * Mock data for the second wave of modules: output, pay and commission,
 * messages, and rules and templates. Same ward as HealthcareDemo.
 */
class ModulesDemo
{
    private CarbonImmutable $weekStart;

    private CarbonImmutable $today;

    public function __construct(?CarbonImmutable $today = null)
    {
        $this->weekStart = ($today ?? CarbonImmutable::today())->startOfWeek(CarbonImmutable::MONDAY);
        $this->today = $this->weekStart->addDays(3);
    }

    /**
     * Care output for last week. Healthcare measures output as care hours
     * per patient day (CHPPD) and care tasks logged per shift.
     *
     * @return array<string, mixed>
     */
    public function output(): array
    {
        $census = [26, 28, 31, 27, 25, 23, 22];
        $careHours = [190, 196, 205, 194, 186, 161, 158];
        $days = [];

        foreach ($census as $i => $patients) {
            $date = $this->weekStart->subWeek()->addDays($i);
            $days[] = [
                'date' => $date->toDateString(),
                'label' => $date->format('D'),
                'patients' => $patients,
                'careHours' => $careHours[$i],
                'tasks' => [212, 228, 251, 219, 204, 181, 176][$i],
            ];
        }

        // [employeeId, shifts, patients, tasks, notes on time %, falls/incidents]
        $rows = [
            [1, 4, 22, 96, 98, 0], [2, 4, 24, 88, 100, 0], [3, 4, 26, 81, 86, 1],
            [4, 4, 21, 92, 95, 0], [5, 5, 30, 104, 97, 0], [6, 3, 15, 58, 90, 0],
            [7, 4, 23, 95, 99, 0], [9, 3, 17, 66, 84, 0], [10, 3, 16, 71, 100, 0],
            [11, 4, 20, 118, 93, 0], [12, 4, 22, 126, 96, 0], [13, 1, 5, 29, 100, 0],
            [14, 4, 21, 121, 98, 0], [15, 4, 23, 94, 97, 0], [16, 4, 22, 90, 94, 0],
        ];

        return [
            'period' => $this->weekStart->subWeek()->format('j M').' – '.$this->weekStart->subDay()->format('j M'),
            'targetChppd' => 7.0,
            'days' => $days,
            'people' => array_map(fn (array $r) => [
                'employeeId' => $r[0],
                'shifts' => $r[1],
                'patients' => $r[2],
                'tasks' => $r[3],
                'notesOnTime' => $r[4],
                'incidents' => $r[5],
            ], $rows),
        ];
    }

    /**
     * Pay settings and incentive plans. Pay lines are worked out on the page
     * from approved hours, so the numbers always match the timesheets.
     *
     * @return array<string, mixed>
     */
    public function pay(): array
    {
        return [
            'period' => $this->weekStart->subWeek()->format('j M').' – '.$this->weekStart->subDay()->format('j M'),
            'payDate' => $this->weekStart->addDays(4)->toDateString(),
            'multipliers' => ['overtime' => 1.5, 'night' => 0.25, 'weekend' => 0.5],
            'incentives' => [
                ['id' => 1, 'name' => 'Open shift pick-up', 'rule' => 'KES 1,500 per open shift claimed', 'budget' => 30000, 'spent' => 12000, 'earners' => [[3, 1500], [12, 3000], [15, 1500], [11, 3000], [7, 3000]]],
                ['id' => 2, 'name' => 'Full attendance', 'rule' => 'KES 2,000 for a month with no lateness', 'budget' => 24000, 'spent' => 14000, 'earners' => [[2, 2000], [5, 2000], [7, 2000], [10, 2000], [12, 2000], [14, 2000], [16, 2000]]],
                ['id' => 3, 'name' => 'Referral', 'rule' => 'KES 5,000 when a referred nurse passes probation', 'budget' => 20000, 'spent' => 5000, 'earners' => [[1, 5000]]],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function messages(): array
    {
        $at = fn (int $daysAgo, string $time) => $this->today->subDays($daysAgo)->format('Y-m-d').' '.$time;

        return [
            'channels' => [
                ['id' => 'announcements', 'name' => 'Announcements', 'kind' => 'announcement', 'members' => 16, 'unread' => 1],
                ['id' => 'ward-4b', 'name' => 'Ward 4B team', 'kind' => 'team', 'members' => 16, 'unread' => 3],
                ['id' => 'night', 'name' => 'Night shift', 'kind' => 'team', 'members' => 8, 'unread' => 0],
                ['id' => 'shift-swaps', 'name' => 'Shift swaps', 'kind' => 'team', 'members' => 16, 'unread' => 2],
            ],
            'messages' => [
                ['id' => 1, 'channel' => 'announcements', 'authorId' => 2, 'body' => 'Christmas rota is published. Please confirm your shifts by Friday.', 'at' => $at(1, '16:10'), 'ack' => ['required' => true, 'done' => 11, 'of' => 16]],
                ['id' => 2, 'channel' => 'announcements', 'authorId' => null, 'author' => 'Infection control', 'body' => 'Hand-hygiene audit starts Monday on all medical wards.', 'at' => $at(0, '09:05'), 'ack' => ['required' => true, 'done' => 6, 'of' => 16]],
                ['id' => 3, 'channel' => 'ward-4b', 'authorId' => 7, 'body' => 'Bed 12 family asking for the doctor again, can someone from day shift follow up?', 'at' => $at(0, '06:58')],
                ['id' => 4, 'channel' => 'ward-4b', 'authorId' => 2, 'body' => 'On it. Rounds start 08:30 today.', 'at' => $at(0, '07:04')],
                ['id' => 5, 'channel' => 'ward-4b', 'authorId' => 15, 'body' => 'Drug fridge temp was 9°C at 07:00. Logged and called pharmacy.', 'at' => $at(0, '07:22')],
                ['id' => 6, 'channel' => 'ward-4b', 'authorId' => 5, 'body' => 'Thanks Daniel. Moving insulin to the ICU fridge until fixed.', 'at' => $at(0, '07:31')],
                ['id' => 7, 'channel' => 'night', 'authorId' => 3, 'body' => 'Quiet night. Bed 4 had a fall risk review, plan is in the notes.', 'at' => $at(0, '06:45')],
                ['id' => 8, 'channel' => 'night', 'authorId' => 6, 'body' => 'Can someone swap Sunday night with me?', 'at' => $at(1, '22:15')],
                ['id' => 9, 'channel' => 'shift-swaps', 'authorId' => 6, 'body' => 'Offering Sun night 19:00–07:00. Looking for any day shift next week.', 'at' => $at(1, '22:17'), 'swap' => ['status' => 'open']],
                ['id' => 10, 'channel' => 'shift-swaps', 'authorId' => 16, 'body' => 'I can take it if you cover my Tue day.', 'at' => $at(0, '08:02')],
            ],
        ];
    }

    /**
     * Rules the roster checks, grouped. Severity "block" stops publishing,
     * "warn" only flags.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'groups' => [
                ['name' => 'Rest and fatigue', 'rules' => [
                    ['id' => 'rest-after-night', 'name' => 'Rest after a night shift', 'value' => 11, 'unit' => 'h', 'severity' => 'block', 'enabled' => true, 'source' => 'Employment Act'],
                    ['id' => 'max-nights', 'name' => 'Nights in a row', 'value' => 3, 'unit' => 'max', 'severity' => 'warn', 'enabled' => true, 'source' => 'Ward policy'],
                    ['id' => 'days-off', 'name' => 'Days off per week', 'value' => 1, 'unit' => 'min', 'severity' => 'block', 'enabled' => true, 'source' => 'Employment Act'],
                ]],
                ['name' => 'Hours', 'rules' => [
                    ['id' => 'weekly-hours', 'name' => 'Hours per week', 'value' => 52, 'unit' => 'h max', 'severity' => 'warn', 'enabled' => true, 'source' => 'Contract'],
                    ['id' => 'overtime-approval', 'name' => 'Overtime needs approval above', 'value' => 2, 'unit' => 'h', 'severity' => 'warn', 'enabled' => true, 'source' => 'Hospital policy'],
                    ['id' => 'meal-break', 'name' => 'Unpaid break per 12 h shift', 'value' => 30, 'unit' => 'min', 'severity' => 'warn', 'enabled' => false, 'source' => 'Ward policy'],
                ]],
                ['name' => 'Skills and licences', 'rules' => [
                    ['id' => 'licence-valid', 'name' => 'Valid practising licence', 'value' => null, 'unit' => null, 'severity' => 'block', 'enabled' => true, 'source' => 'Nursing Council'],
                    ['id' => 'licence-expiring', 'name' => 'Warn before licence expires', 'value' => 30, 'unit' => 'days', 'severity' => 'warn', 'enabled' => true, 'source' => 'Hospital policy'],
                    ['id' => 'senior-on-shift', 'name' => 'Senior nurse on every shift', 'value' => 1, 'unit' => 'min', 'severity' => 'block', 'enabled' => true, 'source' => 'Ward policy'],
                ]],
                ['name' => 'Cover', 'rules' => [
                    ['id' => 'day-ratio', 'name' => 'Patients per nurse, day', 'value' => 8, 'unit' => 'max', 'severity' => 'warn', 'enabled' => true, 'source' => 'Ward policy'],
                    ['id' => 'night-ratio', 'name' => 'Patients per nurse, night', 'value' => 12, 'unit' => 'max', 'severity' => 'warn', 'enabled' => true, 'source' => 'Ward policy'],
                    ['id' => 'min-nurses', 'name' => 'Nurses on the ward', 'value' => 9, 'unit' => 'min', 'severity' => 'block', 'enabled' => true, 'source' => 'Ward policy'],
                ]],
            ],
            'shiftPremiums' => ['D' => 0, 'N' => 25, 'E' => 0, 'C' => 0],
        ];
    }

    /**
     * Next week's demand forecast with its range, drivers and the staff it
     * calls for, plus three roster options the cost optimiser compared.
     *
     * @return array<string, mixed>
     */
    public function forecast(): array
    {
        // [forecast, low, high, nurses needed, nurses scheduled, drivers]
        $rows = [
            [29, 26, 32, 8, 8, ['Monday admissions run high']],
            [30, 27, 33, 8, 7, ['Two theatre lists']],
            [27, 25, 30, 7, 7, []],
            [34, 30, 38, 9, 7, ['Christmas Eve', 'Fewer discharges before holidays']],
            [31, 27, 36, 9, 6, ['Christmas Day', '3 nurses on leave']],
            [26, 23, 30, 7, 7, ['Boxing Day']],
            [24, 21, 27, 6, 6, []],
        ];
        $start = $this->weekStart->addWeek();

        return [
            'week' => $start->format('j M').' – '.$start->addDays(6)->format('j M'),
            'accuracy' => 92,
            'days' => array_map(fn (array $r, int $i) => [
                'date' => $start->addDays($i)->toDateString(),
                'label' => $start->addDays($i)->format('D'),
                'forecast' => $r[0],
                'low' => $r[1],
                'high' => $r[2],
                'needed' => $r[3],
                'scheduled' => $r[4],
                'drivers' => $r[5],
            ], $rows, array_keys($rows)),
            'signals' => ['Patient census (EMR)', 'Theatre bookings', 'Public holidays', 'Last 2 years of history'],
            'options' => [
                ['id' => 'a', 'name' => 'Agency cover', 'cost' => 652000, 'gaps' => 0, 'overtime' => 0, 'fatigue' => 'Low', 'summary' => 'Book 4 agency shifts for 24–25 Dec'],
                ['id' => 'b', 'name' => 'Overtime and swaps', 'cost' => 618000, 'gaps' => 0, 'overtime' => 22, 'fatigue' => 'Medium', 'summary' => 'Offer overtime to rested staff, move Tom off nights', 'recommended' => true],
                ['id' => 'c', 'name' => 'Leave as is', 'cost' => 590000, 'gaps' => 5, 'overtime' => 0, 'fatigue' => 'High', 'summary' => 'Below minimum on 24 and 25 Dec'],
            ],
        ];
    }

    /**
     * Custom rules written in the when / if / then builder.
     *
     * @return list<array<string, mixed>>
     */
    public function customRules(): array
    {
        return [
            ['id' => 1, 'when' => 'shift ends after', 'whenValue' => '22:00', 'if' => 'role is', 'ifValue' => 'Registered Nurse', 'action' => 'pay premium', 'actionValue' => '1.25×', 'enabled' => true],
            ['id' => 2, 'when' => 'shift ends after', 'whenValue' => '22:00', 'if' => 'role is', 'ifValue' => 'Registered Nurse', 'action' => 'require rest', 'actionValue' => '11 h', 'enabled' => true],
            ['id' => 3, 'when' => 'overtime exceeds', 'whenValue' => '4 h a week', 'if' => 'employee type is', 'ifValue' => 'Permanent', 'action' => 'need approval from', 'actionValue' => 'Site manager', 'enabled' => true],
            ['id' => 4, 'when' => 'leave is requested', 'whenValue' => '20–31 Dec', 'if' => 'cover drops below', 'ifValue' => '9 nurses', 'action' => 'need approval from', 'actionValue' => 'HR', 'enabled' => false],
        ];
    }
}
