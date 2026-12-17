<?php

namespace App\Http\Controllers\Workforce;

use App\Http\Controllers\Controller;
use App\Workforce\CurrentRole;
use App\Workforce\Role;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DemoRoleController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::enum(Role::class)],
        ]);

        $request->session()->put(CurrentRole::SESSION_KEY, $validated['role']);

        return to_route('dashboard');
    }
}
