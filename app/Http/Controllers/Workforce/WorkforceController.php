<?php

namespace App\Http\Controllers\Workforce;

use App\Http\Controllers\Controller;
use App\Workforce\CurrentIndustry;
use App\Workforce\CurrentRole;
use App\Workforce\Demo\HealthcareDemo;
use App\Workforce\Demo\ModulesDemo;
use App\Workforce\Demo\PlatformDemo;
use App\Workforce\Demo\ServicesDemo;
use App\Workforce\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Serves the MVP screens from mock data. Each action filters what it returns
 * by the current role's scope, the same way the real API will.
 */
class WorkforceController extends Controller
{
    public function __construct(
        private HealthcareDemo $demo,
        private ModulesDemo $modules,
        private PlatformDemo $platform,
        private ServicesDemo $services,
    ) {}

    public function dashboard(Request $request): Response
    {
        $role = CurrentRole::resolve($request);
        $selfId = $this->selfId($role);

        return $this->page($request, 'dashboard', [
            'employees' => $this->employeesFor($role),
            'shiftTypes' => $this->demo->shiftTypes(),
            'roster' => $this->rosterFor($role),
            'attendance' => $this->scopeRows($role, $this->demo->attendanceToday()),
            'insights' => $role->can('schedule.edit') ? $this->demo->insights() : [],
            'leave' => $this->leaveFor($role),
            'self' => $selfId ? $this->demo->selfService($selfId) : null,
        ]);
    }

    public function schedule(Request $request): Response
    {
        $role = CurrentRole::resolve($request);

        return $this->page($request, 'schedule/index', [
            'employees' => $this->employeesFor($role, includeTeam: true),
            'shiftTypes' => $this->demo->shiftTypes(),
            'roster' => $this->rosterFor($role),
            'insights' => $role->can('schedule.edit') ? $this->demo->insights() : [],
            'selfId' => $this->selfId($role),
        ]);
    }

    public function attendance(Request $request): Response
    {
        $role = CurrentRole::resolve($request);
        $selfId = $this->selfId($role);

        return $this->page($request, 'attendance/index', [
            'employees' => $this->employeesFor($role),
            'attendance' => $this->scopeRows($role, $this->demo->attendanceToday()),
            'timesheets' => $this->scopeRows($role, $this->demo->timesheets()),
            'self' => $selfId ? $this->demo->selfService($selfId) : null,
            'shiftTypes' => $this->demo->shiftTypes(),
            'roster' => $this->rosterFor($role),
        ]);
    }

    public function leave(Request $request): Response
    {
        $role = CurrentRole::resolve($request);

        return $this->page($request, 'leave/index', [
            'employees' => $this->employeesFor($role, includeTeam: true),
            'leave' => $this->leaveFor($role),
        ]);
    }

    public function people(Request $request): Response
    {
        $role = CurrentRole::resolve($request);

        return $this->page($request, 'people/index', [
            'employees' => $this->employeesFor($role),
            'timesheets' => $this->demo->timesheets(),
        ]);
    }

    public function output(Request $request): Response
    {
        return $this->page($request, 'output/index', [
            'employees' => $this->employeesFor(CurrentRole::resolve($request)),
            'output' => $this->modules->output(),
        ]);
    }

    public function pay(Request $request): Response
    {
        return $this->page($request, 'pay/index', [
            'employees' => $this->employeesFor(CurrentRole::resolve($request)),
            'timesheets' => $this->demo->timesheets(),
            'pay' => $this->modules->pay(),
        ]);
    }

    public function messages(Request $request): Response
    {
        $role = CurrentRole::resolve($request);

        return $this->page($request, 'messages/index', [
            'employees' => $this->employeesFor($role, includeTeam: true),
            'selfId' => $this->selfId($role) ?? 2,
            ...$this->modules->messages(),
        ]);
    }

    public function rules(Request $request): Response
    {
        return $this->page($request, 'rules/index', [
            'shiftTypes' => $this->demo->shiftTypes(),
            'customRules' => $this->modules->customRules(),
            ...$this->modules->rules(),
        ]);
    }

    public function forecast(Request $request): Response
    {
        return $this->page($request, 'forecast/index', ['forecast' => $this->modules->forecast()]);
    }

    /** The salon runs its own catalogue, so this page is not translated. */
    public function services(Request $request): Response
    {
        $role = CurrentRole::resolve($request);

        return Inertia::render('services/index', [
            ...$this->services->all(),
            'selfId' => $role->isSelfService() ? ServicesDemo::SELF_STAFF_ID : null,
        ]);
    }

    /** Tenants are real company names, so this page is not translated. */
    public function tenants(): Response
    {
        return Inertia::render('tenants/index', ['tenants' => $this->platform->tenants()]);
    }

    public function audit(Request $request): Response
    {
        return $this->page($request, 'audit/index', ['events' => $this->platform->audit()]);
    }

    public function integrations(Request $request): Response
    {
        return $this->page($request, 'integrations/index', ['integrations' => $this->platform->integrations()]);
    }

    /**
     * Renders a page in the current industry's words: the demo data is
     * written in healthcare terms and translated on the way out.
     *
     * @param  array<string, mixed>  $props
     */
    private function page(Request $request, string $component, array $props): Response
    {
        $industry = CurrentIndustry::resolve($request);

        if (isset($props['shiftTypes']) && is_array($props['shiftTypes'])) {
            $names = $industry->shiftNames();
            $types = [];

            foreach (array_values($props['shiftTypes']) as $i => $type) {
                $types[] = is_array($type) ? [...$type, 'name' => $names[$i] ?? $type['name'] ?? ''] : $type;
            }

            $props['shiftTypes'] = $types;
        }

        /** @var array<string, mixed> $translated */
        $translated = $industry->translate($props);

        return Inertia::render($component, $translated);
    }

    private function selfId(Role $role): ?int
    {
        return match ($role) {
            Role::Employee => HealthcareDemo::SELF_EMPLOYEE_ID,
            Role::Contractor => HealthcareDemo::SELF_CONTRACTOR_ID,
            default => null,
        };
    }

    /**
     * Self-service roles get their own record only, unless the screen needs
     * colleagues' names (a team roster shows who you work with, not their pay).
     *
     * @return list<array<string, mixed>>
     */
    private function employeesFor(Role $role, bool $includeTeam = false): array
    {
        $employees = $this->demo->employees();

        if (! $role->isSelfService()) {
            return $employees;
        }

        $selfId = $this->selfId($role);

        return array_values(array_filter(array_map(function (array $e) use ($selfId, $includeTeam) {
            if ($e['id'] === $selfId) {
                return $e;
            }

            return $includeTeam
                ? ['id' => $e['id'], 'name' => $e['name'], 'role' => $e['role'], 'group' => $e['group'], 'grade' => $e['grade'], 'rate' => 0, 'contractHours' => 0, 'type' => $e['type'], 'phone' => null, 'certifications' => [], 'lastLeaveDaysAgo' => null]
                : null;
        }, $employees)));
    }

    /**
     * @return array<string, mixed>
     */
    private function rosterFor(Role $role): array
    {
        $roster = $this->demo->roster();

        if ($role === Role::Contractor) {
            $roster['shifts'] = array_values(array_filter($roster['shifts'], fn ($s) => $s['employeeId'] === HealthcareDemo::SELF_CONTRACTOR_ID));
            $roster['absences'] = [];
        }

        if ($role->isSelfService()) {
            // Colleagues' absence reasons are private; keep only your own.
            $roster['absences'] = array_values(array_filter($roster['absences'], fn ($a) => $a['employeeId'] === $this->selfId($role)));
        }

        return $roster;
    }

    /**
     * @return array<string, mixed>
     */
    private function leaveFor(Role $role): array
    {
        $leave = $this->demo->leave();

        if ($role->isSelfService()) {
            $leave['requests'] = array_values(array_filter($leave['requests'], fn ($r) => $r['employeeId'] === $this->selfId($role)));
        }

        return $leave;
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function scopeRows(Role $role, array $rows): array
    {
        if (! $role->isSelfService()) {
            return $rows;
        }

        return array_values(array_filter($rows, fn ($r) => $r['employeeId'] === $this->selfId($role)));
    }
}
