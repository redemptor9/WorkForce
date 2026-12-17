<?php

namespace App\Workforce\Demo;

use Carbon\CarbonImmutable;

/**
 * Mock data for the healthcare template: one ward at a Nairobi hospital.
 *
 * Every screen reads from here for now, so swapping in Eloquent models later
 * only changes this layer, not the pages. Dates are relative to today so the
 * demo always shows the current week.
 */
class HealthcareDemo
{
    /** The employee shown when "viewing as" Employee. */
    public const SELF_EMPLOYEE_ID = 15;

    /** The agency worker shown when "viewing as" Contractor. */
    public const SELF_CONTRACTOR_ID = 11;

    private CarbonImmutable $today;

    private CarbonImmutable $weekStart;

    public function __construct(?CarbonImmutable $today = null)
    {
        // The demo week always shows "today" as Thursday so the stories in the
        // data (a missed clock-in, a 4th night in a row) line up.
        $this->weekStart = ($today ?? CarbonImmutable::today())->startOfWeek(CarbonImmutable::MONDAY);
        $this->today = $this->weekStart->addDays(3);
    }

    /**
     * @return array<string, mixed>
     */
    public function workspace(): array
    {
        return [
            'organisation' => 'Riverside General Hospital',
            'site' => 'Riverside Main, Nairobi',
            'team' => 'Ward 4B · Medical',
            'template' => 'Healthcare',
            'country' => 'Kenya',
            'currency' => 'KES',
            'timezone' => 'Africa/Nairobi',
            'today' => $this->today->toDateString(),
            'terms' => ['shift' => 'Shift', 'employee' => 'Staff'],
        ];
    }

    /**
     * Shift types the ward runs. Hours are paid hours after the unpaid break.
     *
     * @return list<array<string, mixed>>
     */
    public function shiftTypes(): array
    {
        return [
            ['code' => 'D', 'name' => 'Day', 'start' => '07:00', 'end' => '19:00', 'hours' => 11.5, 'kind' => 'day'],
            ['code' => 'N', 'name' => 'Night', 'start' => '19:00', 'end' => '07:00', 'hours' => 11.5, 'kind' => 'night'],
            ['code' => 'E', 'name' => 'Early', 'start' => '07:00', 'end' => '15:30', 'hours' => 8, 'kind' => 'day'],
            ['code' => 'C', 'name' => 'On-call', 'start' => '19:00', 'end' => '07:00', 'hours' => 2, 'kind' => 'oncall'],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function employees(): array
    {
        $in = fn (int $days) => $this->today->addDays($days)->toDateString();

        return [
            ['id' => 1, 'name' => 'Grace Wanjiru', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 712 *** 104', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(240)], ['name' => 'BLS', 'expires' => $in(95)]], 'lastLeaveDaysAgo' => 64],
            ['id' => 2, 'name' => 'Mary Achieng', 'role' => 'Senior Nurse (charge)', 'group' => 'nurse', 'grade' => 'Senior RN', 'rate' => 780, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 722 *** 551', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(410)], ['name' => 'ACLS', 'expires' => $in(180)]], 'lastLeaveDaysAgo' => 190],
            ['id' => 3, 'name' => 'Tom Kiprop', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 733 *** 220', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(300)], ['name' => 'BLS', 'expires' => $in(12)]], 'lastLeaveDaysAgo' => 272],
            ['id' => 4, 'name' => 'Faith Mutua', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 701 *** 873', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(150)]], 'lastLeaveDaysAgo' => 41],
            ['id' => 5, 'name' => 'James Mwangi', 'role' => 'Clinical Officer', 'group' => 'nurse', 'grade' => 'CO', 'rate' => 850, 'contractHours' => 40, 'type' => 'Permanent', 'phone' => '+254 711 *** 389', 'certifications' => [['name' => 'COC licence', 'expires' => $in(500)]], 'lastLeaveDaysAgo' => 120],
            ['id' => 6, 'name' => 'Aisha Hassan', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 36, 'type' => 'Part-time', 'phone' => '+254 790 *** 612', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(-3)]], 'lastLeaveDaysAgo' => 88],
            ['id' => 7, 'name' => 'Brian Ochieng', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 745 *** 930', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(330)], ['name' => 'BLS', 'expires' => $in(200)]], 'lastLeaveDaysAgo' => 35],
            ['id' => 8, 'name' => 'Lucy Njeri', 'role' => 'Senior Nurse', 'group' => 'nurse', 'grade' => 'Senior RN', 'rate' => 780, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 727 *** 044', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(380)]], 'lastLeaveDaysAgo' => 0],
            ['id' => 9, 'name' => 'Samuel Kamau', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 708 *** 761', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(90)], ['name' => 'BLS', 'expires' => $in(60)]], 'lastLeaveDaysAgo' => 150],
            ['id' => 10, 'name' => 'Esther Wairimu', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 716 *** 258', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(275)]], 'lastLeaveDaysAgo' => 22],
            ['id' => 15, 'name' => 'Daniel Mutai', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 719 *** 207', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(205)], ['name' => 'BLS', 'expires' => $in(160)]], 'lastLeaveDaysAgo' => 58],
            ['id' => 16, 'name' => 'Wanjiku Kariuki', 'role' => 'Registered Nurse', 'group' => 'nurse', 'grade' => 'RN', 'rate' => 620, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 724 *** 690', 'certifications' => [['name' => 'NCK licence', 'expires' => $in(345)]], 'lastLeaveDaysAgo' => 101],
            ['id' => 11, 'name' => 'Peter Otieno', 'role' => 'Healthcare Assistant', 'group' => 'hca', 'grade' => 'HCA', 'rate' => 410, 'contractHours' => 0, 'type' => 'Agency', 'phone' => '+254 720 *** 337', 'certifications' => [['name' => 'BLS', 'expires' => $in(210)]], 'lastLeaveDaysAgo' => null],
            ['id' => 12, 'name' => 'Halima Abdi', 'role' => 'Healthcare Assistant', 'group' => 'hca', 'grade' => 'HCA', 'rate' => 380, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 741 *** 905', 'certifications' => [['name' => 'BLS', 'expires' => $in(130)]], 'lastLeaveDaysAgo' => 77],
            ['id' => 13, 'name' => 'Kevin Otieno', 'role' => 'Healthcare Assistant', 'group' => 'hca', 'grade' => 'HCA', 'rate' => 380, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 702 *** 118', 'certifications' => [['name' => 'BLS', 'expires' => $in(45)]], 'lastLeaveDaysAgo' => 2],
            ['id' => 14, 'name' => 'Ruth Chebet', 'role' => 'Healthcare Assistant', 'group' => 'hca', 'grade' => 'HCA', 'rate' => 380, 'contractHours' => 48, 'type' => 'Permanent', 'phone' => '+254 793 *** 466', 'certifications' => [['name' => 'BLS', 'expires' => $in(310)]], 'lastLeaveDaysAgo' => 54],
        ];
    }

    /**
     * Seven-day patterns, Monday first. D/N/E/C are shifts, A is annual
     * leave, S is sick leave and "-" is a day off.
     *
     * @return array<int, string>
     */
    private function patterns(): array
    {
        return [
            1 => 'DD--NN-',
            2 => 'D-DD--D',
            3 => 'NNNN---',
            4 => '-DD-DD-',
            5 => 'EEEEE--',
            6 => '-N-N--N',
            7 => 'N--DD-D',
            8 => 'AAAAA--',
            9 => 'N-N--NN',
            10 => 'DND--D-',
            15 => '--DDN-N',
            16 => 'DD--DD-',
            11 => '--D-NN-',
            12 => 'DD--DD-',
            13 => 'SS-D--N',
            14 => 'N-NN--D',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function roster(): array
    {
        $days = [];
        $forecast = [26, 28, 31, 27, 25, 23, 22];

        for ($i = 0; $i < 7; $i++) {
            $date = $this->weekStart->addDays($i);
            $days[] = [
                'date' => $date->toDateString(),
                'label' => $date->format('D'),
                'dayOfMonth' => $date->format('j M'),
                'isToday' => $date->equalTo($this->today),
                'isWeekend' => $date->isWeekend(),
                'census' => $forecast[$i],
            ];
        }

        $shifts = [];
        $absences = [];

        foreach ($this->patterns() as $employeeId => $pattern) {
            foreach (str_split($pattern) as $i => $code) {
                $date = $days[$i]['date'];

                if (in_array($code, ['D', 'N', 'E', 'C'], true)) {
                    $shifts[] = [
                        'id' => "s{$employeeId}-{$i}",
                        'employeeId' => $employeeId,
                        'date' => $date,
                        'type' => $code,
                        'status' => 'published',
                    ];
                } elseif (in_array($code, ['A', 'S'], true)) {
                    $absences[] = [
                        'employeeId' => $employeeId,
                        'date' => $date,
                        'kind' => $code === 'A' ? 'Annual leave' : 'Sick',
                    ];
                }
            }
        }

        return [
            'weekStart' => $this->weekStart->toDateString(),
            'weekLabel' => $this->weekStart->format('j M').' – '.$this->weekStart->addDays(6)->format('j M Y'),
            'days' => $days,
            'shifts' => $shifts,
            'absences' => $absences,
            'budget' => 610000,
            'rules' => [
                'minRestHours' => 11,
                'maxConsecutiveNights' => 3,
                'maxWeeklyHours' => 60,
                'nightPremium' => 1.25,
                'weekendPremium' => 1.5,
                // Nurse-to-patient ratios from the healthcare template.
                'dayRatio' => 8,
                'nightRatio' => 12,
                'hcaPerShift' => 1,
            ],
        ];
    }

    /**
     * Live clock-ins for today's shifts.
     *
     * @return list<array<string, mixed>>
     */
    public function attendanceToday(): array
    {
        $dayIndex = (int) $this->weekStart->diffInDays($this->today);
        $statuses = [
            2 => ['status' => 'on_time', 'in' => '06:52', 'method' => 'Mobile · GPS + selfie', 'verified' => true],
            5 => ['status' => 'late', 'in' => '07:18', 'method' => 'Kiosk · PIN', 'verified' => true],
            7 => ['status' => 'flagged', 'in' => '06:58', 'method' => 'Mobile · GPS + selfie', 'verified' => false, 'flag' => 'Same device as Daniel Mutai, 90 s apart'],
            13 => ['status' => 'missed', 'in' => null, 'method' => null, 'verified' => false],
            15 => ['status' => 'on_time', 'in' => '06:49', 'method' => 'USSD *384#', 'verified' => true],
        ];

        $rows = [];
        $types = collect($this->shiftTypes())->keyBy('code');

        foreach ($this->patterns() as $employeeId => $pattern) {
            $code = $pattern[$dayIndex] ?? '-';
            if (! in_array($code, ['D', 'E', 'N'], true)) {
                continue;
            }
            $type = $types[$code];
            $base = $code === 'N'
                ? ['status' => 'upcoming', 'in' => null, 'method' => null, 'verified' => false]
                : ($statuses[$employeeId] ?? ['status' => 'on_time', 'in' => '06:55', 'method' => 'Kiosk · NFC card', 'verified' => true]);

            $rows[] = [
                'employeeId' => $employeeId,
                'shift' => $type['name'].' '.$type['start'].'–'.$type['end'],
                'scheduledStart' => $type['start'],
                'out' => null,
                'flag' => null,
                ...$base,
            ];
        }

        usort($rows, fn ($a, $b) => [$a['status'] === 'upcoming', $a['employeeId']] <=> [$b['status'] === 'upcoming', $b['employeeId']]);

        return $rows;
    }

    /**
     * Last pay period's timesheets.
     *
     * @return list<array<string, mixed>>
     */
    public function timesheets(): array
    {
        $rows = [
            [1, 46, 46.5, 0.5, 23, 0, [], 'pending'],
            [2, 46, 46, 0, 0, 11.5, [], 'approved'],
            [3, 46, 52.5, 6.5, 46, 0, ['Overtime 6.5 h not pre-approved', '4 nights in a row'], 'pending'],
            [4, 46, 45.2, 0, 11.5, 11.5, ['Left 48 min early on Fri'], 'pending'],
            [5, 40, 40, 0, 0, 0, [], 'approved'],
            [6, 34.5, 34.5, 0, 34.5, 11.5, ['Worked with an expired NCK licence'], 'pending'],
            [7, 46, 46, 0, 0, 11.5, [], 'approved'],
            [9, 34.5, 36, 1.5, 34.5, 23, ['Missed meal break on Sat'], 'pending'],
            [10, 34.5, 34.5, 0, 11.5, 11.5, [], 'approved'],
            [11, 46, 47.5, 1.5, 23, 23, ['Unscheduled punch on Tue'], 'pending'],
            [12, 46, 46, 0, 0, 11.5, [], 'approved'],
            [13, 23, 11.5, 0, 11.5, 0, ['Sick 2 days, note uploaded'], 'pending'],
            [14, 46, 46, 0, 34.5, 11.5, [], 'approved'],
            [15, 46, 46.5, 0, 23, 11.5, [], 'pending'],
            [16, 46, 46, 0, 11.5, 0, [], 'approved'],
        ];

        $period = $this->weekStart->subWeek();

        return array_values(array_map(fn (array $r) => [
            'employeeId' => $r[0],
            'period' => $period->format('j M').' – '.$period->addDays(6)->format('j M'),
            'scheduled' => $r[1],
            'worked' => $r[2],
            'overtime' => $r[3],
            'nightHours' => $r[4],
            'weekendHours' => $r[5],
            'exceptions' => $r[6],
            'status' => $r[7],
        ], $rows));
    }

    /**
     * @return array<string, mixed>
     */
    public function leave(): array
    {
        $d = fn (int $days) => $this->today->addDays($days)->toDateString();
        $christmasEve = $this->today->setDate($this->today->month === 12 ? $this->today->year : $this->today->year - 1, 12, 24);
        $xmas = fn (int $offset) => $christmasEve->addDays($offset)->toDateString();

        return [
            'types' => [
                ['code' => 'annual', 'name' => 'Annual', 'color' => 'chart-1'],
                ['code' => 'sick', 'name' => 'Sick', 'color' => 'chart-5'],
                ['code' => 'study', 'name' => 'Study', 'color' => 'chart-3'],
                ['code' => 'compassionate', 'name' => 'Compassionate', 'color' => 'chart-4'],
                ['code' => 'maternity', 'name' => 'Maternity', 'color' => 'chart-2'],
                ['code' => 'toil', 'name' => 'Time off in lieu', 'color' => 'chart-2'],
            ],
            'requests' => [
                ['id' => 101, 'employeeId' => 2, 'type' => 'annual', 'start' => $xmas(-2), 'end' => $xmas(2), 'days' => 3, 'status' => 'pending', 'reason' => 'Family visit in Kisumu', 'submitted' => $d(-6), 'attachment' => null, 'approvers' => ['Team lead', 'Site manager']],
                ['id' => 102, 'employeeId' => 3, 'type' => 'annual', 'start' => $xmas(-1), 'end' => $xmas(3), 'days' => 3, 'status' => 'pending', 'reason' => 'Rest after night block', 'submitted' => $d(-4), 'attachment' => null, 'approvers' => ['Team lead']],
                ['id' => 103, 'employeeId' => 4, 'type' => 'study', 'start' => $xmas(12), 'end' => $xmas(16), 'days' => 5, 'status' => 'pending', 'reason' => 'BSc Nursing exams', 'submitted' => $d(-2), 'attachment' => 'exam-timetable.pdf', 'approvers' => ['Team lead', 'HR']],
                ['id' => 104, 'employeeId' => 13, 'type' => 'sick', 'start' => $this->weekStart->toDateString(), 'end' => $this->weekStart->addDay()->toDateString(), 'days' => 2, 'status' => 'approved', 'reason' => 'Flu', 'submitted' => $this->weekStart->toDateString(), 'attachment' => 'sick-note.jpg', 'approvers' => ['Team lead']],
                ['id' => 105, 'employeeId' => 8, 'type' => 'annual', 'start' => $this->weekStart->toDateString(), 'end' => $this->weekStart->addDays(4)->toDateString(), 'days' => 5, 'status' => 'approved', 'reason' => null, 'submitted' => $d(-30), 'attachment' => null, 'approvers' => ['Team lead']],
                ['id' => 106, 'employeeId' => 15, 'type' => 'compassionate', 'start' => $d(9), 'end' => $d(9), 'days' => 1, 'status' => 'pending', 'reason' => 'Funeral in Nyeri', 'submitted' => $d(-1), 'attachment' => null, 'approvers' => ['Team lead']],
                ['id' => 108, 'employeeId' => 7, 'type' => 'annual', 'start' => $xmas(0), 'end' => $xmas(2), 'days' => 1, 'status' => 'approved', 'reason' => null, 'submitted' => $d(-25), 'attachment' => null, 'approvers' => ['Team lead']],
                ['id' => 109, 'employeeId' => 16, 'type' => 'annual', 'start' => $xmas(-3), 'end' => $xmas(0), 'days' => 4, 'status' => 'approved', 'reason' => 'Wedding', 'submitted' => $d(-50), 'attachment' => null, 'approvers' => ['Team lead']],
                ['id' => 107, 'employeeId' => 7, 'type' => 'annual', 'start' => $d(-20), 'end' => $d(-16), 'days' => 5, 'status' => 'declined', 'reason' => null, 'submitted' => $d(-40), 'attachment' => null, 'approvers' => ['Team lead']],
            ],
            'balances' => [
                ['type' => 'annual', 'entitled' => 21, 'accrued' => 20.1, 'taken' => 12, 'pending' => 0, 'carryOver' => 3, 'expires' => $this->today->setDate($this->today->year + 1, 3, 31)->toDateString()],
                ['type' => 'sick', 'entitled' => 30, 'accrued' => 30, 'taken' => 2, 'pending' => 0, 'carryOver' => 0, 'expires' => null],
                ['type' => 'compassionate', 'entitled' => 5, 'accrued' => 5, 'taken' => 0, 'pending' => 1, 'carryOver' => 0, 'expires' => null],
                ['type' => 'study', 'entitled' => 10, 'accrued' => 10, 'taken' => 0, 'pending' => 0, 'carryOver' => 0, 'expires' => null],
            ],
            'holidays' => [
                ['date' => $xmas(1), 'name' => 'Christmas Day'],
                ['date' => $xmas(2), 'name' => 'Boxing Day'],
                ['date' => $xmas(8), 'name' => "New Year's Day"],
            ],
            // Minimum nurses on the ward per day from the site's cover rule.
            'minimumCover' => 9,
            'teamSize' => 12,
        ];
    }

    /**
     * AI suggestions for the manager. Each carries the reasoning behind it.
     *
     * @return list<array<string, mixed>>
     */
    public function insights(): array
    {
        return [
            [
                'id' => 'cover-1',
                'kind' => 'cover',
                'title' => 'Kevin Otieno is unlikely to make today’s shift',
                'summary' => 'No clock-in 25 min after his 07:00 start and no reply to the call. Halima Abdi is ranked first to cover.',
                'action' => 'Offer shift to Halima',
                'confidence' => 0.92,
                'why' => ['BLS certified', '36 h rest since her last shift', 'Overtime cost: KES 0', 'Accepted 4 of her last 5 offers'],
                'candidates' => [
                    ['employeeId' => 12, 'score' => 92, 'reasons' => ['Rested 36 h', 'No overtime', 'Prefers days']],
                    ['employeeId' => 11, 'score' => 64, 'reasons' => ['Agency rate', 'Rested 20 h']],
                ],
            ],
            [
                'id' => 'fatigue-1',
                'kind' => 'wellbeing',
                'title' => 'Tom Kiprop is on his 4th straight night',
                'summary' => 'No annual leave in 9 months and overtime is rising. Fatigue risk is high.',
                'action' => 'Swap Thursday night',
                'confidence' => 0.88,
                'why' => ['Rule: max 3 consecutive nights (Healthcare template)', '52.5 h worked last week', 'Last leave 272 days ago'],
                'candidates' => [],
            ],
            [
                'id' => 'leave-1',
                'kind' => 'leave',
                'title' => 'Approve Mary, delay Tom',
                'summary' => 'Approving both drops the ward below minimum cover on 24 Dec.',
                'action' => 'Review leave',
                'confidence' => 0.81,
                'why' => ['Mary asked first (6 days ago)', 'Tom’s dates overlap Mary’s on 23–26 Dec', 'Minimum: 9 of 12 nurses available each day', 'Brian and Wanjiku are already off on 24 Dec'],
                'candidates' => [],
            ],
            [
                'id' => 'forecast-1',
                'kind' => 'forecast',
                'title' => 'Friday night is one nurse short',
                'summary' => 'Two elective lists moved to Friday, so the census forecast stays at 25 overnight.',
                'action' => 'Post open shift',
                'confidence' => 0.74,
                'why' => ['Theatre bookings +4 for Friday', 'Nurse-to-patient ratio 1:12 at night', 'Same pattern in 3 of the last 4 weeks'],
                'candidates' => [],
            ],
        ];
    }

    /**
     * What the employee sees on their phone.
     *
     * @return array<string, mixed>
     */
    public function selfService(int $employeeId): array
    {
        return [
            'employeeId' => $employeeId,
            'payEstimate' => ['gross' => 28420, 'hours' => 46.5, 'premiums' => 3570, 'period' => $this->today->format('F Y')],
            'announcements' => [
                ['title' => 'New hand-hygiene audit from Monday', 'from' => 'Infection control', 'ago' => '2 h ago', 'ack' => false],
                ['title' => 'Christmas rota published, please confirm', 'from' => 'Mary Achieng', 'ago' => 'Yesterday', 'ack' => true],
            ],
            'openShifts' => [
                ['date' => $this->today->addDays(2)->toDateString(), 'shift' => 'Night 19:00–07:00', 'team' => 'Ward 4B', 'premium' => 'Night 1.25×'],
                ['date' => $this->today->addDays(3)->toDateString(), 'shift' => 'Day 07:00–19:00', 'team' => 'ICU (cross-site)', 'premium' => 'Weekend 1.5×'],
            ],
        ];
    }
}
