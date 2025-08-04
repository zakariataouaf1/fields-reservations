<?php

namespace App\Jobs;

use App\Models\Matche;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class UpdateMatchStatus
{


    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $now = Carbon::now();

        // Scheduled → Ongoing (match is currently live)
        $toOngoing = Matche::where('match_status', 'scheduled')
            ->whereRaw("CONCAT(DATE(match_date), ' ', start_time) <= ?", [$now])
            ->whereRaw("CONCAT(DATE(match_date), ' ', end_time) > ?", [$now])
            ->update(['match_status' => 'ongoing']);

        // Ongoing → Completed (match just ended)
        $ongoingToCompleted = Matche::where('match_status', 'ongoing')
            ->whereRaw("CONCAT(DATE(match_date), ' ', end_time) <= ?", [$now])
            ->update(['match_status' => 'completed']);

        // Scheduled → Completed (match was missed and it's fully in the past)
        $scheduledToCompleted = Matche::where('match_status', 'scheduled')
            ->whereRaw("CONCAT(DATE(match_date), ' ', end_time) <= ?", [$now])
            ->update(['match_status' => 'completed']);

        // Log result
        $totalCompleted = $ongoingToCompleted + $scheduledToCompleted;

        if ($toOngoing > 0 || $totalCompleted > 0) {
            \Log::info("Status updated: {$toOngoing} to ongoing, {$totalCompleted} to completed");
        }
    }
}
