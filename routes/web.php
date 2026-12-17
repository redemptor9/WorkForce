<?php

use App\Http\Controllers\Workforce\DemoRoleController;
use App\Http\Controllers\Workforce\WorkforceController;
use App\Http\Middleware\EnsureRoleCan;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [WorkforceController::class, 'dashboard'])->name('dashboard');

    Route::get('schedule', [WorkforceController::class, 'schedule'])
        ->middleware(EnsureRoleCan::class.':schedule')->name('schedule');

    Route::get('attendance', [WorkforceController::class, 'attendance'])
        ->middleware(EnsureRoleCan::class.':attendance')->name('attendance');

    Route::get('leave', [WorkforceController::class, 'leave'])
        ->middleware(EnsureRoleCan::class.':leave')->name('leave');

    Route::get('people', [WorkforceController::class, 'people'])
        ->middleware(EnsureRoleCan::class.':people')->name('people');

    Route::post('demo/role', DemoRoleController::class)->name('demo.role');
});

require __DIR__.'/settings.php';
