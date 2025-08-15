<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentGroupStanding extends Model
{
    public $fillable = ['group_id', 'team_id', 'matches_played', 'wins', 'draws', 'losses', 'goals_for', 'goals_against', 'goal_difference', 'points', 'position', 'qualified'];

    public function team()
    {
        return $this->belongsTo(TournamentTeam::class, 'team_id');
    }
}
