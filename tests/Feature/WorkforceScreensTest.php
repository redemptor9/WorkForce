<?php

namespace Tests\Feature;

use App\Models\User;
use App\Workforce\Demo\HealthcareDemo;
use App\Workforce\Demo\ServicesDemo;
use App\Workforce\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WorkforceScreensTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsRole(string $role): self
    {
        $this->actingAs(User::factory()->create());
        $this->post(route('demo.role'), ['role' => $role])->assertRedirect(route('dashboard'));

        return $this;
    }

    public function test_team_lead_sees_every_mvp_screen(): void
    {
        $this->actingAsRole('team_lead');

        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('workspace.role.value', 'team_lead')
            ->has('insights', 4)
            ->where('self', null)
        );

        foreach (['schedule' => 'schedule/index', 'attendance' => 'attendance/index', 'leave' => 'leave/index', 'people' => 'people/index'] as $route => $component) {
            $this->get(route($route))->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_employee_only_gets_their_own_records(): void
    {
        $this->actingAsRole('employee');

        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->where('self.employeeId', HealthcareDemo::SELF_EMPLOYEE_ID)
            ->has('insights', 0)
            ->has('employees', 1)
        );

        $this->get(route('leave'))->assertInertia(fn (Assert $page) => $page
            ->where('leave.requests', fn ($requests) => collect($requests)->every(fn ($r) => $r['employeeId'] === HealthcareDemo::SELF_EMPLOYEE_ID))
        );

        // Colleagues appear on the team roster without their pay rates.
        $this->get(route('schedule'))->assertInertia(fn (Assert $page) => $page
            ->where('employees', fn ($employees) => collect($employees)
                ->reject(fn ($e) => $e['id'] === HealthcareDemo::SELF_EMPLOYEE_ID)
                ->every(fn ($e) => $e['rate'] === 0 && $e['certifications'] === []))
        );

        $this->get(route('people'))->assertForbidden();
    }

    public function test_contractor_cannot_open_leave_or_people(): void
    {
        $this->actingAsRole('contractor');

        $this->get(route('schedule'))->assertOk();
        $this->get(route('leave'))->assertForbidden();
        $this->get(route('people'))->assertForbidden();
    }

    public function test_owner_is_a_super_admin_with_every_screen_and_all_data(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('dashboard'))->assertInertia(fn (Assert $page) => $page
            ->where('workspace.role.value', 'platform_admin')
            ->where('workspace.abilities', Role::ALL)
            ->has('employees', 16)
            ->has('insights', 4)
        );

        foreach (['schedule', 'attendance', 'leave', 'people', 'output', 'pay', 'messages', 'rules', 'services', 'forecast', 'tenants', 'audit', 'integrations'] as $route) {
            $this->get(route($route))->assertOk();
        }
    }

    public function test_super_admin_can_switch_industry_and_the_words_follow(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post(route('demo.industry'), ['industry' => 'retail'])->assertRedirect();

        $this->get(route('schedule'))->assertInertia(fn (Assert $page) => $page
            ->where('workspace.industry.value', 'retail')
            ->where('workspace.team', 'Store 12 · Front of store')
            ->where('employees.0.role', 'Cashier')
            ->where('shiftTypes.0.name', 'Open')
            ->where('employees.0.group', 'nurse')
        );
    }

    public function test_team_lead_cannot_switch_industry(): void
    {
        $this->actingAsRole('team_lead');

        $this->post(route('demo.industry'), ['industry' => 'retail'])->assertForbidden();
        $this->get(route('tenants'))->assertForbidden();
        $this->get(route('audit'))->assertForbidden();
    }

    public function test_team_lead_opens_the_second_wave_modules(): void
    {
        $this->actingAsRole('team_lead');

        $this->get(route('output'))->assertInertia(fn (Assert $page) => $page
            ->component('output/index')
            ->has('output.days', 7)
        );
        $this->get(route('pay'))->assertInertia(fn (Assert $page) => $page
            ->component('pay/index')
            ->has('pay.incentives', 3)
        );
        $this->get(route('messages'))->assertInertia(fn (Assert $page) => $page
            ->component('messages/index')
            ->has('channels', 4)
        );
        $this->get(route('rules'))->assertInertia(fn (Assert $page) => $page
            ->component('rules/index')
            ->has('groups', 4)
            ->where('workspace.abilities', fn ($abilities) => ! collect($abilities)->contains('rules.edit'))
        );
    }

    public function test_employee_gets_messages_but_not_pay_or_rules(): void
    {
        $this->actingAsRole('employee');

        $this->get(route('messages'))->assertInertia(fn (Assert $page) => $page
            ->where('selfId', HealthcareDemo::SELF_EMPLOYEE_ID)
            ->where('employees', fn ($employees) => collect($employees)
                ->reject(fn ($e) => $e['id'] === HealthcareDemo::SELF_EMPLOYEE_ID)
                ->every(fn ($e) => $e['rate'] === 0))
        );
        $this->get(route('services'))->assertInertia(fn (Assert $page) => $page
            ->component('services/index')
            ->where('selfId', ServicesDemo::SELF_STAFF_ID)
        );
        $this->get(route('pay'))->assertForbidden();
        $this->get(route('output'))->assertForbidden();
        $this->get(route('rules'))->assertForbidden();
    }

    public function test_unknown_roles_are_rejected(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post(route('demo.role'), ['role' => 'owner'])->assertSessionHasErrors('role');
    }
}
