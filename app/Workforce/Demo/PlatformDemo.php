<?php

namespace App\Workforce\Demo;

use Carbon\CarbonImmutable;

/**
 * Mock data for the platform layer: tenants (for the super admin), the audit
 * log and integrations.
 */
class PlatformDemo
{
    private CarbonImmutable $today;

    public function __construct(?CarbonImmutable $today = null)
    {
        $this->today = ($today ?? CarbonImmutable::today())->startOfWeek(CarbonImmutable::MONDAY)->addDays(3);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function tenants(): array
    {
        // [name, industry, tier, country, employees, sites, plan, mrr (KES), status, since (days ago)]
        $rows = [
            ['Riverside General Hospital', 'healthcare', 'Enterprise', 'Kenya', 1840, 4, 'Enterprise', 920000, 'active', 410],
            ['FreshMart Supermarkets', 'retail', 'Enterprise', 'Kenya', 2650, 38, 'Enterprise', 1190000, 'active', 365],
            ['Glow Beauty Studio', 'personal_services', 'Micro', 'Kenya', 9, 1, 'Starter', 2700, 'active', 120],
            ['Savanna Grand Hotel', 'hospitality', 'Mid-market', 'Kenya', 310, 2, 'Growth', 124000, 'active', 200],
            ['Athi River Packaging', 'manufacturing', 'Mid-market', 'Kenya', 540, 2, 'Growth', 216000, 'active', 95],
            ['Swift Logistics', 'logistics', 'Mid-market', 'Uganda', 420, 5, 'Growth', 168000, 'past_due', 260],
            ['Shield Guards Ltd', 'security', 'Enterprise', 'Kenya', 3100, 140, 'Enterprise', 1240000, 'active', 300],
            ['Connect BPO', 'call_centre', 'Mid-market', 'Rwanda', 680, 1, 'Growth', 272000, 'active', 75],
            ['BuildRight Contractors', 'construction', 'Mid-market', 'Tanzania', 230, 6, 'Growth', 92000, 'trial', 9],
            ['Lakeside Academy', 'education', 'Small', 'Kenya', 64, 1, 'Starter', 19200, 'active', 150],
            ['Mwangi & Partners', 'professional', 'Small', 'Kenya', 42, 1, 'Starter', 12600, 'active', 60],
            ['Kijiji Tech', 'software', 'Mid-market', 'Kenya', 120, 1, 'Growth', 48000, 'trial', 4],
            ['Kericho Green Estates', 'agriculture', 'Mid-market', 'Kenya', 900, 3, 'Growth', 180000, 'active', 500],
            ['ShiftPool', 'gig', 'Small', 'Nigeria', 48, 1, 'Starter', 14400, 'active', 30],
            ['Kings Barbershop', 'personal_services', 'Micro', 'Kenya', 5, 1, 'Free', 0, 'active', 14],
        ];

        return array_map(fn (array $r, int $i) => [
            'id' => $i + 1,
            'name' => $r[0],
            'industry' => $r[1],
            'tier' => $r[2],
            'country' => $r[3],
            'employees' => $r[4],
            'sites' => $r[5],
            'plan' => $r[6],
            'mrr' => $r[7],
            'status' => $r[8],
            'since' => $this->today->subDays($r[9])->toDateString(),
        ], $rows, array_keys($rows));
    }

    /**
     * Every edit, approval, override and AI decision. Healthcare wording; the
     * industry vocabulary translates it on the way out.
     *
     * @return list<array<string, mixed>>
     */
    public function audit(): array
    {
        $at = fn (int $daysAgo, string $time) => $this->today->subDays($daysAgo)->format('Y-m-d').' '.$time;

        $rows = [
            [$at(0, '07:26'), 'AI assistant', 'ai', 'Offered shift', 'Shift · Thu day · Ward 4B', null, 'Halima Abdi', 'Certified, 36 h rested, no overtime cost', true],
            [$at(0, '07:21'), 'System', 'attendance', 'Flagged punch', 'Clock-in · Brian Ochieng', null, 'Needs review', 'Same device as Daniel Mutai, 90 s apart', true],
            [$at(0, '06:49'), 'Daniel Mutai', 'attendance', 'Clocked in', 'Clock-in · USSD *384#', null, '06:49', null, false],
            [$at(1, '16:10'), 'Mary Achieng', 'schedule', 'Published roster', 'Roster · 21–27 Dec', 'Draft', 'Published', null, false],
            [$at(1, '15:58'), 'Mary Achieng', 'override', 'Overrode rule', 'Rule · Nights in a row', 'Warn', 'Allowed once', 'Tom agreed, no other night cover', false],
            [$at(1, '14:02'), 'Joseph Kariuki', 'approval', 'Approved leave', 'Leave · Lucy Njeri · Annual', 'Pending', 'Approved', null, false],
            [$at(1, '11:40'), 'AI assistant', 'ai', 'Suggested approval order', 'Leave · 24 Dec clash', null, 'Approve Mary, delay Tom', 'Ward drops below minimum on 24 Dec', true],
            [$at(2, '17:15'), 'Grace Otieno', 'permission', 'Changed role', 'User · Samuel Kamau', 'Employee', 'Team lead (acting)', 'Covering for Mary 26–28 Dec', false],
            [$at(2, '09:30'), 'Grace Otieno', 'rules', 'Changed rule', 'Rule · Hours per week', '48 h', '52 h', 'New collective agreement', false],
            [$at(3, '10:12'), 'Super admin', 'permission', 'Opened support grant', 'Tenant · Riverside General Hospital', null, '24 h read-only', 'Ticket #4821', false],
            [$at(3, '08:05'), 'System', 'pay', 'Locked pay period', 'Pay period · 1–7 Dec', 'Open', 'Locked', null, false],
            [$at(4, '13:44'), 'Mary Achieng', 'approval', 'Approved timesheet', 'Timesheet · Esther Wairimu', 'Pending', 'Approved', null, false],
        ];

        return array_map(fn (array $r, int $i) => [
            'id' => $i + 1,
            'at' => $r[0],
            'actor' => $r[1],
            'category' => $r[2],
            'action' => $r[3],
            'entity' => $r[4],
            'before' => $r[5],
            'after' => $r[6],
            'reason' => $r[7],
            'ai' => $r[8],
        ], $rows, array_keys($rows));
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function integrations(): array
    {
        return [
            ['id' => 'mpesa', 'name' => 'M-Pesa', 'category' => 'Payments', 'summary' => 'Commission and casual pay-outs, earned wage access', 'connected' => true],
            ['id' => 'airtel', 'name' => 'Airtel Money', 'category' => 'Payments', 'summary' => 'Mobile money pay-outs', 'connected' => false],
            ['id' => 'sage', 'name' => 'Sage Payroll', 'category' => 'Payroll and HR', 'summary' => 'Hours, premiums and pay out', 'connected' => true],
            ['id' => 'quickbooks', 'name' => 'QuickBooks', 'category' => 'Payroll and HR', 'summary' => 'Pay journals and invoices', 'connected' => false],
            ['id' => 'workday', 'name' => 'Workday', 'category' => 'Payroll and HR', 'summary' => 'Employee records in', 'connected' => false],
            ['id' => 'whatsapp', 'name' => 'WhatsApp Business', 'category' => 'Messaging', 'summary' => 'Shift alerts and the assistant', 'connected' => true],
            ['id' => 'sms', 'name' => 'SMS and USSD', 'category' => 'Messaging', 'summary' => 'Clock-in and leave on feature phones', 'connected' => true],
            ['id' => 'emr', 'name' => 'Hospital EMR', 'category' => 'Demand signals', 'summary' => 'Patient census for forecasting', 'connected' => true],
            ['id' => 'pos', 'name' => 'POS and bookings', 'category' => 'Demand signals', 'summary' => 'Sales and appointments for forecasting', 'connected' => false],
            ['id' => 'jira', 'name' => 'Jira and GitHub', 'category' => 'Delivery and IT', 'summary' => 'Stories and releases as output', 'connected' => false],
            ['id' => 'servicenow', 'name' => 'ServiceNow', 'category' => 'Delivery and IT', 'summary' => 'Tickets and SLAs as output', 'connected' => false],
            ['id' => 'pagerduty', 'name' => 'PagerDuty', 'category' => 'Delivery and IT', 'summary' => 'On-call rotas and call-out pay', 'connected' => false],
            ['id' => 'entra', 'name' => 'Microsoft Entra ID', 'category' => 'Identity', 'summary' => 'Single sign-on and provisioning', 'connected' => true],
            ['id' => 'google', 'name' => 'Google Workspace', 'category' => 'Identity', 'summary' => 'Single sign-on and calendars', 'connected' => false],
            ['id' => 'zkteco', 'name' => 'Biometric terminals', 'category' => 'Hardware', 'summary' => 'Punches from wall terminals', 'connected' => true],
            ['id' => 'powerbi', 'name' => 'Power BI', 'category' => 'Analytics', 'summary' => 'Reports and raw data out', 'connected' => false],
        ];
    }
}
