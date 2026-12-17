<?php

namespace App\Http\Middleware;

use App\Workforce\CurrentRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRoleCan
{
    public function handle(Request $request, Closure $next, string $ability): Response
    {
        abort_unless(CurrentRole::resolve($request)->can($ability), 403);

        return $next($request);
    }
}
