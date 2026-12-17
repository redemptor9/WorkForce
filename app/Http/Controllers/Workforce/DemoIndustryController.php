<?php

namespace App\Http\Controllers\Workforce;

use App\Http\Controllers\Controller;
use App\Workforce\CurrentIndustry;
use App\Workforce\CurrentRole;
use App\Workforce\Industry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DemoIndustryController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        abort_unless(CurrentRole::resolve($request)->can('industry.switch'), 403);

        $validated = $request->validate([
            'industry' => ['required', Rule::enum(Industry::class)],
        ]);

        $request->session()->put(CurrentIndustry::SESSION_KEY, $validated['industry']);

        return back();
    }
}
