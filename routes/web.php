<?php

use App\Http\Controllers\Workforce\DemoIndustryController;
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

    Route::get('output', [WorkforceController::class, 'output'])
        ->middleware(EnsureRoleCan::class.':output')->name('output');

    Route::get('pay', [WorkforceController::class, 'pay'])
        ->middleware(EnsureRoleCan::class.':pay')->name('pay');

    Route::get('messages', [WorkforceController::class, 'messages'])
        ->middleware(EnsureRoleCan::class.':messages')->name('messages');

    Route::get('rules', [WorkforceController::class, 'rules'])
        ->middleware(EnsureRoleCan::class.':rules')->name('rules');

    Route::get('forecast', [WorkforceController::class, 'forecast'])
        ->middleware(EnsureRoleCan::class.':forecast')->name('forecast');

    Route::get('services', [WorkforceController::class, 'services'])
        ->middleware(EnsureRoleCan::class.':services')->name('services');

    Route::get('tenants', [WorkforceController::class, 'tenants'])
        ->middleware(EnsureRoleCan::class.':tenants')->name('tenants');

    Route::get('audit', [WorkforceController::class, 'audit'])
        ->middleware(EnsureRoleCan::class.':audit')->name('audit');

    Route::get('integrations', [WorkforceController::class, 'integrations'])
        ->middleware(EnsureRoleCan::class.':integrations')->name('integrations');

    Route::post('demo/role', DemoRoleController::class)->name('demo.role');
    Route::post('demo/industry', DemoIndustryController::class)->name('demo.industry');
});

require __DIR__.'/settings.php';
