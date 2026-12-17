<?php

namespace App\Workforce;

use Illuminate\Http\Request;

/**
 * The industry template the demo tenant runs on. Stored in the session so a
 * super admin or organisation admin can preview every template.
 */
class CurrentIndustry
{
    public const SESSION_KEY = 'workforce.industry';

    public static function resolve(Request $request): Industry
    {
        if (! $request->hasSession()) {
            return Industry::Healthcare;
        }

        return Industry::tryFrom((string) $request->session()->get(self::SESSION_KEY)) ?? Industry::Healthcare;
    }
}
