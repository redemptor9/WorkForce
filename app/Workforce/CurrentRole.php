<?php

namespace App\Workforce;

use Illuminate\Http\Request;

/**
 * Resolves the role the signed-in user is acting as.
 *
 * Until real memberships exist, the role comes from a demo switcher stored in
 * the session so every persona's screens can be reviewed from one account.
 */
class CurrentRole
{
    public const SESSION_KEY = 'workforce.role';

    public static function default(): Role
    {
        return Role::PlatformAdmin;
    }

    public static function resolve(Request $request): Role
    {
        if (! $request->hasSession()) {
            return self::default();
        }

        return Role::tryFrom((string) $request->session()->get(self::SESSION_KEY)) ?? self::default();
    }
}
