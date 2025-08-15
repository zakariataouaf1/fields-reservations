<?php

use App\Jobs\CheckAchievementsJob;
use App\Jobs\UpdateMatchStatus;
use App\Jobs\UpdateTournamentStatus;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::job(CheckAchievementsJob::class)
    ->everyTenMinutes()
    ->withoutOverlapping(10)
    ->name('check-achievements')
    ->onOneServer();

Schedule::job(UpdateMatchStatus::class)
    ->everySecond()
    ->withoutOverlapping();



Schedule::job(UpdateTournamentStatus::class)
    ->everySecond()
    ->withoutOverlapping()
    ->name('update-tournament-status');
