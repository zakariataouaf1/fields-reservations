<?php

namespace App\Jobs;

use App\Models\Tournament;
use App\Models\TournamentGroup;
use App\Models\TournamentGroupMatchSchedule;
use App\Models\TournamentGroupTeam;
use App\Models\TournamentGroupStanding;
use App\Models\TournamentRound;
use App\Models\TournamentMatch;
use App\Models\TournamentTeam;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class UpdateTournamentStatus
{
    public function __construct()
    {
        //
    }

    public function handle(): void
    {
        $now = Carbon::now();

        // 1. Pending → Registration
        $toRegistration = Tournament::where('status', 'pending')
            ->where('registration_start', '<=', $now)
            ->update(['status' => 'registration']);

        // 2. Registration → Preparing
        $toPreparing = Tournament::where('status', 'registration')
            ->where('registration_end', '<=', $now)
            ->get();

        foreach ($toPreparing as $tournament) {
            $tournament->status = 'preparing';
            $tournament->save();

            if ($tournament->has_group_stage) {
                \Log::info("Creating group stage for tournament {$tournament->id}");
                $this->createGroupStage($tournament);
            } else {
                // Only create elimination rounds if none exist
                $existingRounds = TournamentRound::where('tournament_id', $tournament->id)
                    ->where('round_type', '!=', 'group_stage')
                    ->exists();
                if (!$existingRounds) {
                    \Log::info("Creating elimination rounds for tournament {$tournament->id}");
                    $this->createEliminationRounds($tournament);
                }
            }
        }

        // 3. Preparing → Ongoing
        $toOngoing = Tournament::where('status', 'preparing')
            ->where('tournament_start', '<=', $now)
            ->update(['status' => 'ongoing']);

        // 4. Ongoing → Completed
        $toCompleted = Tournament::where('status', 'ongoing')
            ->whereNotNull('tournament_end')
            ->where('tournament_end', '<=', $now)
            ->update(['status' => 'completed']);

        if ($toRegistration > 0 || $toPreparing->count() > 0 || $toOngoing > 0 || $toCompleted > 0) {
            \Log::info("Tournament status updated: {$toRegistration} to registration, {$toPreparing->count()} to preparing, {$toOngoing} to ongoing, {$toCompleted} to completed");
        }
    }

    private function createGroupStage(Tournament $tournament): void
    {
        $teams = TournamentTeam::where('tournament_id', $tournament->id)
            ->where('status', 'pending')
            ->inRandomOrder()
            ->get();

        $numTeams = $teams->count();
        $maxTeams = $tournament->max_teams;
        if ($numTeams < 4) {
            \Log::warning("Not enough approved teams for tournament {$tournament->id} to create groups: {$numTeams} teams found");
            return;
        }

        $teamsPerGroup = 4;
        $numGroups = ceil($numTeams / $teamsPerGroup);

        $groups = [];
        for ($i = 0; $i < $numGroups; $i++) {
            $group = TournamentGroup::create([
                'tournament_id' => $tournament->id,
                'group_name' => 'Group ' . chr(65 + $i),
                'group_order' => $i + 1,
                'max_teams' => $teamsPerGroup,
                'teams_advance' => 2,
            ]);
            $groups[] = $group;
        }

        $teamIndex = 0;
        foreach ($groups as $group) {
            for ($i = 0; $i < $teamsPerGroup && $teamIndex < $numTeams; $i++) {
                TournamentGroupTeam::create([
                    'group_id' => $group->id,
                    'team_id' => $teams[$teamIndex]->id,
                ]);
                TournamentGroupStanding::create([
                    'group_id' => $group->id,
                    'team_id' => $teams[$teamIndex]->id,
                    'matches_played' => 0,
                    'wins' => 0,
                    'draws' => 0,
                    'losses' => 0,
                    'goals_for' => 0,
                    'goals_against' => 0,
                    'goal_difference' => 0,
                    'points' => 0,
                    'position' => 0,
                    'qualified' => false,
                ]);
                $teamIndex++;
            }
        }

        TournamentRound::create([
            'tournament_id' => $tournament->id,
            'name' => 'Group Stage',
            'round_number' => 1,
            'teams_required' => $numTeams,
            'round_type' => 'group_stage',
            'is_active' => true,
        ]);

        foreach ($groups as $group) {
            $groupTeams = TournamentGroupTeam::where('group_id', $group->id)
                ->pluck('team_id')
                ->toArray();

            $matchday = 1;
            $teamCount = count($groupTeams);
            $baseDate = Carbon::parse($tournament->tournament_start);

            for ($i = 0; $i < $teamCount - 1; $i++) {
                // Set match date for this matchday (increment by 3 days per matchday)
                $matchDate = $baseDate->copy()->addDays(($matchday - 1) * 3);

                for ($j = $i + 1; $j < $teamCount; $j++) {
                    TournamentGroupMatchSchedule::create([
                        'group_id' => $group->id,
                        'team_a_id' => $groupTeams[$i],
                        'team_b_id' => $groupTeams[$j],
                        'matchday' => $matchday,
                        'match_date' => $matchDate,
                    ]);
                }
                $matchday++;
            }
        }

        \Log::info("Group stage created for tournament {$tournament->id} with {$numGroups} groups, standings, and match schedules with dates initialized");
    }

    private function createEliminationRounds(Tournament $tournament): void
    {
        if ($tournament->has_group_stage) {
            \Log::info("Skipping elimination rounds for tournament {$tournament->id} as it has group stage");
            return;
        }

        $teams = TournamentTeam::where('tournament_id', $tournament->id)
            ->where('status', 'pending')
            ->inRandomOrder()
            ->get();

        $numTeams = $teams->count();
        if ($numTeams < 2) {
            \Log::warning("Not enough approved teams for tournament {$tournament->id} to create elimination rounds: {$numTeams} teams found");
            return;
        }

        $rounds = [
            16 => 'round_of_16',
            8 => 'quarter_final',
            4 => 'semi_final',
            2 => 'final',
        ];

        // Find the appropriate round type based on number of teams
        $teamsRequired = null;
        foreach ($rounds as $num => $type) {
            if ($numTeams >= $num) {
                $teamsRequired = $num;
                $roundType = $type;
                break;
            }
        }

        if (!$teamsRequired) {
            \Log::warning("Not enough teams for a valid elimination round in tournament {$tournament->id}: {$numTeams} teams found");
            return;
        }

        $round = TournamentRound::create([
            'tournament_id' => $tournament->id,
            'name' => ucfirst(str_replace('_', ' ', $roundType)),
            'round_number' => 1,
            'teams_required' => $teamsRequired,
            'round_type' => $roundType,
            'is_active' => true,
        ]);

        $matchNumber = 1;
        $baseDate = Carbon::parse($tournament->tournament_start);
        $matchDate = $baseDate->copy()->startOfDay()->addHours(14); // Set to 2 PM on tournament start date

        // Create matches based on number of teams
        $numMatches = $numTeams / 2; // 8 matches for 16 teams, 4 matches for 8 teams
        for ($i = 0; $i < $numTeams; $i += 2) {
            if ($i + 1 < $numTeams) {
                TournamentMatch::create([
                    'tournament_id' => $tournament->id,
                    'round_id' => $round->id,
                    'team_a_id' => $teams[$i]->id,
                    'team_b_id' => $teams[$i + 1]->id,
                    'pitch_id' => $tournament->pitch_id,
                    'match_datetime' => $matchDate,
                    'status' => 'scheduled',
                    'match_number_in_round' => $matchNumber,
                    'bracket_position' => $matchNumber,
                ]);
                $matchNumber++;
            }
        }

        \Log::info("Elimination round {$roundType} created for tournament {$tournament->id} with {$numTeams} teams and {$numMatches} matches scheduled on {$matchDate->toDateString()}");
    }
}
