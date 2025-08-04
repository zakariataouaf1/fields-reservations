<?php

namespace App\Jobs;

use App\Models\User;
use App\Models\Achievement;
use App\Models\UserAchievement;
use App\Models\PlayerStat;
use App\Models\MatchResult;
use App\Models\MatchParticipant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CheckAchievementsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle()
    {
        Log::info('Starting achievement check job');

        try {
            $this->checkFirstGoalAchievement();
            $this->check50GoalsAchievement();
            $this->checkFirstWinAchievement();
            $this->check5WinStreakAchievement();

            Log::info('Achievement check job completed successfully');
        } catch (\Exception $e) {
            Log::error('Achievement check job failed: ' . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Check and award "First Goal" achievement
     */
    private function checkFirstGoalAchievement()
    {
        $achievement = Achievement::where('name', 'First Goal')->first();
        if (!$achievement) {
            Log::warning('First Goal achievement not found in database');
            return;
        }

        // Find players who have scored their first goal but don't have the achievement yet
        $playersWithFirstGoal = PlayerStat::select('player_id')
            ->where('goals', '>', 0)
            ->whereNotExists(function ($query) use ($achievement) {
                $query->select(DB::raw(1))
                    ->from('user_achievements')
                    ->whereColumn('user_achievements.user_id', 'player_stats.player_id')
                    ->where('user_achievements.achievement_id', $achievement->id);
            })
            ->groupBy('player_id')
            ->pluck('player_id');

        foreach ($playersWithFirstGoal as $playerId) {
            $this->awardAchievement($playerId, $achievement->id);
            Log::info("Awarded 'First Goal' achievement to player {$playerId}");
        }
    }

    /**
     * Check and award "50 Goals" achievement
     */
    private function check50GoalsAchievement()
    {
        $achievement = Achievement::where('name', '50 Goals')->first();
        if (!$achievement) {
            Log::warning('50 Goals achievement not found in database');
            return;
        }

        // Find players who have scored 50+ goals but don't have the achievement yet
        $playersWithFiftyGoals = PlayerStat::select('player_id')
            ->selectRaw('SUM(goals) as total_goals')
            ->whereNotExists(function ($query) use ($achievement) {
                $query->select(DB::raw(1))
                    ->from('user_achievements')
                    ->whereColumn('user_achievements.user_id', 'player_stats.player_id')
                    ->where('user_achievements.achievement_id', $achievement->id);
            })
            ->groupBy('player_id')
            ->havingRaw('SUM(goals) >= 50')
            ->pluck('player_id');

        foreach ($playersWithFiftyGoals as $playerId) {
            $this->awardAchievement($playerId, $achievement->id);
            Log::info("Awarded '50 Goals' achievement to player {$playerId}");
        }
    }

    /**
     * Check and award "First Win" achievement
     */
    private function checkFirstWinAchievement()
    {
        $achievement = Achievement::where('name', 'First Win')->first();
        if (!$achievement) {
            Log::warning('First Win achievement not found in database');
            return;
        }

        // Find players who have their first win but don't have the achievement yet
        $playersWithFirstWin = DB::table('match_players as mp')
            ->join('match_results as mr', 'mp.match_id', '=', 'mr.match_id')
            ->select('mp.player_id')
            ->where(function ($query) {
                $query->where(function ($q) {
                    $q->where('mp.team', 'A')->where('mr.result', 'team_a_win');
                })->orWhere(function ($q) {
                    $q->where('mp.team', 'B')->where('mr.result', 'team_b_win');
                });
            })
            ->whereNotExists(function ($query) use ($achievement) {
                $query->select(DB::raw(1))
                    ->from('user_achievements')
                    ->whereColumn('user_achievements.user_id', 'mp.player_id')
                    ->where('user_achievements.achievement_id', $achievement->id);
            })
            ->groupBy('mp.player_id')
            ->pluck('mp.player_id');

        foreach ($playersWithFirstWin as $playerId) {
            $this->awardAchievement($playerId, $achievement->id);
            Log::info("Awarded 'First Win' achievement to player {$playerId}");
        }
    }

    /**
     * Check and award "5-Win Streak" achievement
     */
    private function check5WinStreakAchievement()
    {
        $achievement = Achievement::where('name', '5-Win Streak')->first();
        if (!$achievement) {
            Log::warning('5-Win Streak achievement not found in database');
            return;
        }

        // Get all players who don't have this achievement yet
        $playersWithoutAchievement = User::whereNotExists(function ($query) use ($achievement) {
            $query->select(DB::raw(1))
                ->from('user_achievements')
                ->whereColumn('user_achievements.user_id', 'users.id')
                ->where('user_achievements.achievement_id', $achievement->id);
        })->pluck('id');

        foreach ($playersWithoutAchievement as $playerId) {
            if ($this->hasWinStreak($playerId, 5)) {
                $this->awardAchievement($playerId, $achievement->id);
                Log::info("Awarded '5-Win Streak' achievement to player {$playerId}");
            }
        }
    }

    /**
     * Check if a player has a specific win streak
     */
    private function hasWinStreak($playerId, $streakLength)
    {
        // Get player's recent matches ordered by date (most recent first)
        $recentMatches = DB::table('match_players as mp')
            ->join('match_results as mr', 'mp.match_id', '=', 'mr.match_id')
            ->join('matches as m', 'mp.match_id', '=', 'm.id')
            ->select(
                'mp.match_id',
                'mp.team',
                'mr.result',
                'm.match_date'
            )
            ->where('mp.player_id', $playerId)
            ->where('m.match_status', 'completed')
            ->orderBy('m.match_date', 'desc')
            ->orderBy('m.start_time', 'desc')
            ->limit($streakLength * 2) // Get more matches to ensure we can find a streak
            ->get();

        $currentStreak = 0;
        $maxStreak = 0;

        foreach ($recentMatches as $match) {
            $isWin = false;

            if ($match->team === 'A' && $match->result === 'team_a_win') {
                $isWin = true;
            } elseif ($match->team === 'B' && $match->result === 'team_b_win') {
                $isWin = true;
            }

            if ($isWin) {
                $currentStreak++;
                $maxStreak = max($maxStreak, $currentStreak);
            } else {
                $currentStreak = 0;
            }

            // If we found the required streak, no need to continue
            if ($maxStreak >= $streakLength) {
                return true;
            }
        }

        return $maxStreak >= $streakLength;
    }

    /**
     * Award achievement to a player
     */
    private function awardAchievement($userId, $achievementId)
    {
        UserAchievement::firstOrCreate([
            'user_id' => $userId,
            'achievement_id' => $achievementId,
        ], [
            'achieved_at' => now(),
        ]);
    }
}
