<?php

namespace App\Http\Middleware;

use App\Workforce\CurrentIndustry;
use App\Workforce\CurrentRole;
use App\Workforce\Demo\HealthcareDemo;
use App\Workforce\Industry;
use App\Workforce\Role;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'workspace' => fn () => [
                ...CurrentIndustry::resolve($request)->translate(app(HealthcareDemo::class)->workspace()),
                'template' => CurrentIndustry::resolve($request)->label(),
                'industry' => CurrentIndustry::resolve($request)->toArray(),
                'industries' => array_map(fn (Industry $i) => $i->toArray(), Industry::cases()),
                'vocabulary' => CurrentIndustry::resolve($request)->vocabulary(),
                'role' => CurrentRole::resolve($request)->toArray(),
                'abilities' => CurrentRole::resolve($request)->abilities(),
                'roles' => array_map(fn (Role $role) => $role->toArray(), Role::cases()),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
