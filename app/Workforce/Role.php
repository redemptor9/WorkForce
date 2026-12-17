<?php

namespace App\Workforce;

/**
 * The eight built-in roles. Each role maps to the modules it can open, and
 * the scope of people it can see. Enterprises will later clone and edit these.
 */
enum Role: string
{
    case PlatformAdmin = 'platform_admin';
    case OrgAdmin = 'org_admin';
    case Hr = 'hr';
    case SiteManager = 'site_manager';
    case TeamLead = 'team_lead';
    case Employee = 'employee';
    case Contractor = 'contractor';
    case Auditor = 'auditor';

    /** Every ability in the product. The super admin holds all of them. */
    public const ALL = [
        'dashboard', 'schedule', 'schedule.edit', 'attendance', 'attendance.approve', 'leave', 'leave.approve', 'people',
        'output', 'pay', 'pay.export', 'messages', 'rules', 'rules.edit', 'services', 'forecast', 'audit', 'integrations',
        'industry.switch', 'tenants',
    ];

    public function label(): string
    {
        return match ($this) {
            self::PlatformAdmin => 'Super admin',
            self::OrgAdmin => 'Organisation admin',
            self::Hr => 'HR / people ops',
            self::SiteManager => 'Site manager',
            self::TeamLead => 'Team lead',
            self::Employee => 'Employee',
            self::Contractor => 'Contractor / agency',
            self::Auditor => 'Auditor (read-only)',
        };
    }

    public function scope(): string
    {
        return match ($this) {
            self::PlatformAdmin => 'Every tenant, role, industry and screen',
            self::OrgAdmin => 'Whole organisation',
            self::Hr => 'All employees',
            self::SiteManager => 'Riverside Main site',
            self::TeamLead => 'Ward 4B team',
            self::Employee => 'Self only',
            self::Contractor => 'Shifts offered to them',
            self::Auditor => 'Read-only, access ends 31 Jan',
        };
    }

    /**
     * Modules this role can open.
     *
     * @return list<string>
     */
    public function abilities(): array
    {
        return match ($this) {
            self::PlatformAdmin => self::ALL,
            self::OrgAdmin => ['dashboard', 'schedule', 'schedule.edit', 'attendance', 'attendance.approve', 'leave', 'leave.approve', 'people', 'output', 'pay', 'pay.export', 'messages', 'rules', 'rules.edit', 'services', 'forecast', 'audit', 'integrations', 'industry.switch'],
            self::Hr => ['dashboard', 'schedule', 'attendance', 'attendance.approve', 'leave', 'leave.approve', 'people', 'output', 'pay', 'pay.export', 'messages', 'rules', 'rules.edit', 'services', 'audit'],
            self::SiteManager => ['dashboard', 'schedule', 'schedule.edit', 'attendance', 'attendance.approve', 'leave', 'leave.approve', 'people', 'output', 'pay', 'messages', 'rules', 'rules.edit', 'services', 'forecast'],
            self::TeamLead => ['dashboard', 'schedule', 'schedule.edit', 'attendance', 'attendance.approve', 'leave', 'leave.approve', 'people', 'output', 'pay', 'messages', 'rules', 'services', 'forecast'],
            self::Employee => ['dashboard', 'schedule', 'attendance', 'leave', 'messages', 'services'],
            self::Contractor => ['dashboard', 'schedule', 'attendance', 'messages'],
            self::Auditor => ['dashboard', 'schedule', 'attendance', 'leave', 'output', 'pay', 'rules', 'services', 'audit'],
        };
    }

    public function can(string $ability): bool
    {
        return in_array($ability, $this->abilities(), true);
    }

    /** Roles that only see their own records. */
    public function isSelfService(): bool
    {
        return in_array($this, [self::Employee, self::Contractor], true);
    }

    /**
     * @return array{value: string, label: string, scope: string}
     */
    public function toArray(): array
    {
        return ['value' => $this->value, 'label' => $this->label(), 'scope' => $this->scope()];
    }
}
