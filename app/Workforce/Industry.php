<?php

namespace App\Workforce;

/**
 * Industry templates. Each one renames the demo's roles, shifts, demand and
 * output so the same screens read naturally for that kind of business.
 *
 * The demo data is written in healthcare terms; vocabulary() maps those terms
 * to the chosen industry and is applied to every string sent to the page.
 */
enum Industry: string
{
    case Healthcare = 'healthcare';
    case Retail = 'retail';
    case Hospitality = 'hospitality';
    case PersonalServices = 'personal_services';
    case Manufacturing = 'manufacturing';
    case Logistics = 'logistics';
    case Security = 'security';
    case CallCentre = 'call_centre';
    case Construction = 'construction';
    case Education = 'education';
    case Professional = 'professional';
    case Software = 'software';
    case ItOps = 'it_ops';
    case Agriculture = 'agriculture';
    case Gig = 'gig';

    /**
     * Shift names are "|"-separated, in the order Day, Night, Early, On-call.
     *
     * @return array<string, string>
     */
    public function profile(): array
    {
        return match ($this) {
            self::Healthcare => [
                'name' => 'Healthcare', 'org' => 'Riverside General Hospital', 'site' => 'Riverside Main', 'team' => 'Ward 4B', 'dept' => 'Medical',
                'primary' => 'nurse', 'primaryLabel' => 'Nurses and clinical officers', 'support' => 'HCA', 'supportLabel' => 'Healthcare assistants',
                'standard' => 'Registered Nurse', 'senior' => 'Senior Nurse', 'specialist' => 'Clinical Officer', 'supportTitle' => 'Healthcare Assistant',
                'gStandard' => 'RN', 'gSenior' => 'Senior RN', 'gSpecialist' => 'CO',
                'licence' => 'NCK licence', 'cert' => 'BLS', 'advanced' => 'ACLS', 'specialistLicence' => 'COC licence', 'regulator' => 'Nursing Council',
                'demand' => 'patient', 'tasks' => 'Care tasks', 'metric' => 'Care hours per patient',
                'shifts' => 'Day|Night|Early|On-call',
                'summary' => 'Wards, 24/7 rotations, licences, patient ratios', 'output' => 'Patients seen, visits completed',
            ],
            self::Retail => [
                'name' => 'Retail', 'org' => 'FreshMart Supermarkets', 'site' => 'Westlands Branch', 'team' => 'Store 12', 'dept' => 'Front of store',
                'primary' => 'cashier', 'primaryLabel' => 'Cashiers and supervisors', 'support' => 'Stocker', 'supportLabel' => 'Stock and shelf staff',
                'standard' => 'Cashier', 'senior' => 'Shift Supervisor', 'specialist' => 'Customer Service Lead', 'supportTitle' => 'Shelf Stocker',
                'gStandard' => 'C1', 'gSenior' => 'SUP', 'gSpecialist' => 'CSL',
                'licence' => 'Till certification', 'cert' => 'Food handling', 'advanced' => 'Cash office', 'specialistLicence' => 'Refund authority', 'regulator' => 'Company policy',
                'demand' => 'customer', 'tasks' => 'Units scanned', 'metric' => 'Labour hours per customer',
                'shifts' => 'Open|Close|Mid|Standby',
                'summary' => 'Stores, peak-hour cover, minimum cover per till', 'output' => 'Sales per hour, units scanned',
            ],
            self::Hospitality => [
                'name' => 'Hospitality', 'org' => 'Savanna Grand Hotel', 'site' => 'Upper Hill', 'team' => 'Restaurant', 'dept' => 'Food and beverage',
                'primary' => 'server', 'primaryLabel' => 'Servers and captains', 'support' => 'Runner', 'supportLabel' => 'Runners and stewards',
                'standard' => 'Server', 'senior' => 'Captain', 'specialist' => 'Sommelier', 'supportTitle' => 'Food Runner',
                'gStandard' => 'S1', 'gSenior' => 'CPT', 'gSpecialist' => 'SOM',
                'licence' => 'Food handler licence', 'cert' => 'First aid', 'advanced' => 'Alcohol service', 'specialistLicence' => 'Wine certification', 'regulator' => 'County health',
                'demand' => 'cover', 'tasks' => 'Tables turned', 'metric' => 'Labour hours per cover',
                'shifts' => 'Lunch|Dinner|Breakfast|Event',
                'summary' => 'Outlets, split shifts, tip pooling', 'output' => 'Covers served, tables turned',
            ],
            self::PersonalServices => [
                'name' => 'Personal services', 'org' => 'Glow Beauty Studio', 'site' => 'Kilimani', 'team' => 'Main salon', 'dept' => 'Hair and beauty',
                'primary' => 'stylist', 'primaryLabel' => 'Stylists and barbers', 'support' => 'Assistant', 'supportLabel' => 'Assistants and washers',
                'standard' => 'Stylist', 'senior' => 'Senior Stylist', 'specialist' => 'Master Barber', 'supportTitle' => 'Salon Assistant',
                'gStandard' => 'JR', 'gSenior' => 'SR', 'gSpecialist' => 'MB',
                'licence' => 'Cosmetology licence', 'cert' => 'Hygiene', 'advanced' => 'Colour specialist', 'specialistLicence' => 'Barber licence', 'regulator' => 'County licensing',
                'demand' => 'client', 'tasks' => 'Services performed', 'metric' => 'Staff hours per client',
                'shifts' => 'Full day|Late|Morning|On-call',
                'summary' => 'Appointments and walk-ins, commission per service', 'output' => 'Clients served, service revenue',
            ],
            self::Manufacturing => [
                'name' => 'Manufacturing', 'org' => 'Athi River Packaging', 'site' => 'Plant 2', 'team' => 'Line 3', 'dept' => 'Production',
                'primary' => 'operator', 'primaryLabel' => 'Machine operators', 'support' => 'Packer', 'supportLabel' => 'Packers and handlers',
                'standard' => 'Machine Operator', 'senior' => 'Line Leader', 'specialist' => 'Maintenance Tech', 'supportTitle' => 'Packer',
                'gStandard' => 'OP2', 'gSenior' => 'LL', 'gSpecialist' => 'MT',
                'licence' => 'Machine ticket', 'cert' => 'Safety induction', 'advanced' => 'Forklift', 'specialistLicence' => 'Electrical ticket', 'regulator' => 'OSH Act',
                'demand' => 'order', 'tasks' => 'Units produced', 'metric' => 'Labour hours per order',
                'shifts' => 'Day|Night|Swing|Standby',
                'summary' => 'Lines, 2- and 3-shift rotations, safety tickets', 'output' => 'Units produced, scrap rate',
            ],
            self::Logistics => [
                'name' => 'Logistics', 'org' => 'Swift Logistics', 'site' => 'Embakasi Hub', 'team' => 'Dispatch A', 'dept' => 'Warehouse',
                'primary' => 'picker', 'primaryLabel' => 'Pickers and drivers', 'support' => 'Loader', 'supportLabel' => 'Loaders',
                'standard' => 'Picker', 'senior' => 'Team Leader', 'specialist' => 'Driver', 'supportTitle' => 'Loader',
                'gStandard' => 'P1', 'gSenior' => 'TL', 'gSpecialist' => 'DRV',
                'licence' => 'Forklift licence', 'cert' => 'Safety induction', 'advanced' => 'Hazmat', 'specialistLicence' => 'Driving licence', 'regulator' => 'NTSA',
                'demand' => 'order', 'tasks' => 'Picks and packs', 'metric' => 'Labour hours per order',
                'shifts' => 'Day wave|Night wave|Early wave|Standby',
                'summary' => 'Shift waves tied to dispatch, driving-hour limits', 'output' => 'Picks, packs, deliveries',
            ],
            self::Security => [
                'name' => 'Security', 'org' => 'Shield Guards Ltd', 'site' => 'Gigiri Client Site', 'team' => 'Post 4', 'dept' => 'Static guarding',
                'primary' => 'guard', 'primaryLabel' => 'Guards and supervisors', 'support' => 'Patroller', 'supportLabel' => 'Mobile patrol',
                'standard' => 'Guard', 'senior' => 'Site Supervisor', 'specialist' => 'Control Room Officer', 'supportTitle' => 'Patrol Officer',
                'gStandard' => 'G1', 'gSenior' => 'SS', 'gSpecialist' => 'CRO',
                'licence' => 'PSRA licence', 'cert' => 'First aid', 'advanced' => 'Fire marshal', 'specialistLicence' => 'CCTV licence', 'regulator' => 'PSRA',
                'demand' => 'checkpoint', 'tasks' => 'Patrols logged', 'metric' => 'Guard hours per checkpoint',
                'shifts' => 'Day|Night|Relief|Standby',
                'summary' => '12-hour posts across client sites, geofenced check-ins', 'output' => 'Patrols logged, incidents reported',
            ],
            self::CallCentre => [
                'name' => 'Call centres', 'org' => 'Connect BPO', 'site' => 'Mombasa Road', 'team' => 'Queue 2', 'dept' => 'Customer care',
                'primary' => 'agent', 'primaryLabel' => 'Agents and team leads', 'support' => 'Back office', 'supportLabel' => 'Back-office agents',
                'standard' => 'Agent', 'senior' => 'Team Lead', 'specialist' => 'Quality Analyst', 'supportTitle' => 'Back-office Agent',
                'gStandard' => 'A1', 'gSenior' => 'TL', 'gSpecialist' => 'QA',
                'licence' => 'Product certification', 'cert' => 'Data protection', 'advanced' => 'Escalations', 'specialistLicence' => 'QA certification', 'regulator' => 'Client SLA',
                'demand' => 'call', 'tasks' => 'Calls handled', 'metric' => 'Agent hours per call',
                'shifts' => 'Day|Night|Early|Overflow',
                'summary' => 'Interval staffing, Erlang forecasts, adherence', 'output' => 'Calls handled, AHT, CSAT',
            ],
            self::Construction => [
                'name' => 'Construction', 'org' => 'BuildRight Contractors', 'site' => 'Ruaka Towers', 'team' => 'Crew B', 'dept' => 'Structures',
                'primary' => 'mason', 'primaryLabel' => 'Masons and foremen', 'support' => 'Labourer', 'supportLabel' => 'General labourers',
                'standard' => 'Mason', 'senior' => 'Foreman', 'specialist' => 'Site Engineer', 'supportTitle' => 'Labourer',
                'gStandard' => 'M1', 'gSenior' => 'FM', 'gSpecialist' => 'ENG',
                'licence' => 'NCA trade card', 'cert' => 'Safety induction', 'advanced' => 'Working at height', 'specialistLicence' => 'EBK registration', 'regulator' => 'NCA',
                'demand' => 'task', 'tasks' => 'Tasks signed off', 'metric' => 'Crew hours per task',
                'shifts' => 'Day|Night pour|Early|Standby',
                'summary' => 'Project crews, GPS site check-in, equipment pairing', 'output' => 'Jobs completed, tasks signed off',
            ],
            self::Education => [
                'name' => 'Education', 'org' => 'Lakeside Academy', 'site' => 'Main campus', 'team' => 'Science dept', 'dept' => 'Secondary',
                'primary' => 'teacher', 'primaryLabel' => 'Teachers', 'support' => 'TA', 'supportLabel' => 'Teaching assistants',
                'standard' => 'Teacher', 'senior' => 'Head of Department', 'specialist' => 'Lab Technician', 'supportTitle' => 'Teaching Assistant',
                'gStandard' => 'T1', 'gSenior' => 'HOD', 'gSpecialist' => 'LT',
                'licence' => 'TSC registration', 'cert' => 'Child safeguarding', 'advanced' => 'Exam marking', 'specialistLicence' => 'Lab safety', 'regulator' => 'TSC',
                'demand' => 'learner', 'tasks' => 'Lessons taught', 'metric' => 'Staff hours per learner',
                'shifts' => 'Full day|Evening prep|Morning|Duty',
                'summary' => 'Timetables, terms, substitute pool', 'output' => 'Classes taught, cover lessons',
            ],
            self::Professional => [
                'name' => 'Professional services', 'org' => 'Mwangi & Partners', 'site' => 'Nairobi office', 'team' => 'Audit team', 'dept' => 'Assurance',
                'primary' => 'consultant', 'primaryLabel' => 'Consultants', 'support' => 'Analyst', 'supportLabel' => 'Analysts',
                'standard' => 'Consultant', 'senior' => 'Manager', 'specialist' => 'Tax Specialist', 'supportTitle' => 'Analyst',
                'gStandard' => 'C2', 'gSenior' => 'MGR', 'gSpecialist' => 'TAX',
                'licence' => 'ICPAK licence', 'cert' => 'Ethics', 'advanced' => 'IFRS', 'specialistLicence' => 'Tax agent licence', 'regulator' => 'ICPAK',
                'demand' => 'engagement', 'tasks' => 'Billable hours', 'metric' => 'Hours per engagement',
                'shifts' => 'Office|Client site|Remote|On-call',
                'summary' => 'Hybrid days, project time codes', 'output' => 'Billable hours, deliverables',
            ],
            self::Software => [
                'name' => 'Software teams', 'org' => 'Kijiji Tech', 'site' => 'Nairobi HQ', 'team' => 'Payments squad', 'dept' => 'Engineering',
                'primary' => 'engineer', 'primaryLabel' => 'Engineers', 'support' => 'QA', 'supportLabel' => 'QA and support',
                'standard' => 'Software Engineer', 'senior' => 'Tech Lead', 'specialist' => 'SRE', 'supportTitle' => 'QA Engineer',
                'gStandard' => 'E2', 'gSenior' => 'TL', 'gSpecialist' => 'SRE',
                'licence' => 'Security training', 'cert' => 'Code review', 'advanced' => 'Incident commander', 'specialistLicence' => 'Cloud certification', 'regulator' => 'Team agreement',
                'demand' => 'story point', 'tasks' => 'Stories delivered', 'metric' => 'Hours per story point',
                'shifts' => 'Focus day|On-call|Core hours|Standby',
                'summary' => 'Sprints, on-call rotas, protected focus time', 'output' => 'Stories delivered, releases shipped',
            ],
            self::ItOps => [
                'name' => 'IT operations', 'org' => 'FreshMart ICT', 'site' => 'Head office', 'team' => 'Service desk', 'dept' => 'IT support',
                'primary' => 'technician', 'primaryLabel' => 'Technicians', 'support' => 'Desk agent', 'supportLabel' => 'Service desk agents',
                'standard' => 'Field Technician', 'senior' => 'Support Lead', 'specialist' => 'Network Engineer', 'supportTitle' => 'Service Desk Agent',
                'gStandard' => 'T2', 'gSenior' => 'SL', 'gSpecialist' => 'NET',
                'licence' => 'POS certification', 'cert' => 'ITIL', 'advanced' => 'Payments', 'specialistLicence' => 'CCNA', 'regulator' => 'SLA policy',
                'demand' => 'ticket', 'tasks' => 'Tickets resolved', 'metric' => 'Staff hours per ticket',
                'shifts' => 'Day|Night|Trading hours|On-call',
                'summary' => '24/7 support, branch visits, skill routing', 'output' => 'Tickets resolved, SLAs met',
            ],
            self::Agriculture => [
                'name' => 'Agriculture', 'org' => 'Kericho Green Estates', 'site' => 'North estate', 'team' => 'Field 7', 'dept' => 'Harvest',
                'primary' => 'picker', 'primaryLabel' => 'Pickers and supervisors', 'support' => 'Casual', 'supportLabel' => 'Daily casuals',
                'standard' => 'Tea Picker', 'senior' => 'Field Supervisor', 'specialist' => 'Tractor Driver', 'supportTitle' => 'Casual Worker',
                'gStandard' => 'P1', 'gSenior' => 'FS', 'gSpecialist' => 'TD',
                'licence' => 'Estate ID', 'cert' => 'Chemical safety', 'advanced' => 'First aid', 'specialistLicence' => 'Driving licence', 'regulator' => 'Estate policy',
                'demand' => 'tonne', 'tasks' => 'Kilos picked', 'metric' => 'Labour hours per tonne',
                'shifts' => 'Morning|Afternoon|Early|Standby',
                'summary' => 'Seasonal labour, piece-rate pay', 'output' => 'Kilos picked, rows harvested',
            ],
            self::Gig => [
                'name' => 'Gig workforce', 'org' => 'ShiftPool', 'site' => 'Nairobi pool', 'team' => 'Events crew', 'dept' => 'On demand',
                'primary' => 'worker', 'primaryLabel' => 'Pool workers', 'support' => 'Helper', 'supportLabel' => 'Helpers',
                'standard' => 'Pool Worker', 'senior' => 'Crew Lead', 'specialist' => 'Specialist', 'supportTitle' => 'Helper',
                'gStandard' => '4★', 'gSenior' => '5★', 'gSpecialist' => 'PRO',
                'licence' => 'ID verified', 'cert' => 'Induction', 'advanced' => 'Top rated', 'specialistLicence' => 'Trade certificate', 'regulator' => 'Platform policy',
                'demand' => 'booking', 'tasks' => 'Shifts completed', 'metric' => 'Hours per booking',
                'shifts' => 'Day|Night|Short|Standby',
                'summary' => 'Open shifts claimed by workers, instant pay-out', 'output' => 'Shifts completed, ratings',
            ],
        };
    }

    /**
     * @return list<string>
     */
    public function shiftNames(): array
    {
        return explode('|', $this->profile()['shifts']);
    }

    public function label(): string
    {
        return $this->profile()['name'];
    }

    /**
     * Healthcare term => this industry's term, longest first so phrases win
     * over the words inside them.
     *
     * @return array<string, string>
     */
    public function vocabulary(): array
    {
        if ($this === self::Healthcare) {
            return [];
        }

        $from = self::Healthcare->profile();
        $to = $this->profile();
        $map = [
            $from['org'] => $to['org'],
            $from['site'] => $to['site'],
            "{$from['team']} · {$from['dept']}" => "{$to['team']} · {$to['dept']}",
            $from['team'] => $to['team'],
            $from['primaryLabel'] => $to['primaryLabel'],
            $from['supportLabel'] => $to['supportLabel'],
            'Senior Nurse (charge)' => "{$to['senior']} (charge)",
            $from['supportTitle'] => $to['supportTitle'],
            $from['senior'] => $to['senior'],
            $from['standard'] => $to['standard'],
            $from['specialist'] => $to['specialist'],
            $from['specialistLicence'] => $to['specialistLicence'],
            $from['licence'] => $to['licence'],
            $from['regulator'] => $to['regulator'],
            $from['metric'] => $to['metric'],
            $from['tasks'] => $to['tasks'],
            'Healthcare template' => "{$to['name']} template",
            'Theatre lists moved, census stays high.' => 'Demand forecast stays high.',
            'census' => 'demand',
            'HCAs' => $to['support'].'s',
            'Nurses' => ucfirst($to['primary']).'s',
            'nurses' => $to['primary'].'s',
            'Nurse' => ucfirst($to['primary']),
            'nurse' => $to['primary'],
            'Patients' => ucfirst($to['demand']).'s',
            'patients' => $to['demand'].'s',
            'Patient' => ucfirst($to['demand']),
            'patient' => $to['demand'],
        ];

        // Short codes only as whole words, so "RN" never matches inside a name.
        foreach (['gSenior', 'gStandard', 'gSpecialist', 'cert', 'advanced'] as $key) {
            $map['/'.$from[$key].'/'] = $to[$key];
        }
        $map['/HCA/'] = $to['support'];

        return $map;
    }

    /**
     * Applies the vocabulary to a string, or to every string in an array.
     */
    public function translate(mixed $value): mixed
    {
        $map = $this->vocabulary();

        if ($map === []) {
            return $value;
        }

        return $this->walk($value, $map);
    }

    /** Keys that hold codes the page logic matches on, never shown as words. */
    private const CODE_KEYS = ['group', 'kind', 'code', 'status', 'channel', 'id', 'value', 'slot', 'severity'];

    /**
     * @param  array<string, string>  $map
     */
    private function walk(mixed $value, array $map): mixed
    {
        if (is_array($value)) {
            foreach ($value as $key => $item) {
                if (! in_array($key, self::CODE_KEYS, true)) {
                    $value[$key] = $this->walk($item, $map);
                }
            }

            return $value;
        }

        if (! is_string($value)) {
            return $value;
        }

        foreach ($map as $from => $to) {
            $value = str_starts_with($from, '/')
                ? (string) preg_replace('/\\b'.preg_quote(trim($from, '/'), '/').'\\b/u', $to, $value)
                : str_replace($from, $to, $value);
        }

        return $value;
    }

    /**
     * @return array{value: string, label: string, summary: string, output: string}
     */
    public function toArray(): array
    {
        $p = $this->profile();

        return ['value' => $this->value, 'label' => $p['name'], 'summary' => $p['summary'], 'output' => $p['output']];
    }
}
