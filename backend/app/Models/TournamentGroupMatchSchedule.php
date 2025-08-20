<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentGroupMatchSchedule extends Model
{
    public $fillable = ['group_id', 'team_a_id', 'team_b_id', 'matchday', 'match_date'];
    public $table = "tournament_group_match_schedule";

    public function group()
    {
        return $this->belongsTo(TournamentGroup::class, 'group_id');
    }

    public function teamA()
    {
        return $this->belongsTo(TournamentTeam::class, 'team_a_id');
    }

    public function teamB()
    {
        return $this->belongsTo(TournamentTeam::class, 'team_b_id');
    }
}
