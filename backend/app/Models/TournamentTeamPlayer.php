<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentTeamPlayer extends Model
{
    protected $fillable = ['team_id', 'player_id'];
    protected $table = 'tournament_team_players';
    public function team()
    {
        return $this->belongsTo(TournamentTeam::class, 'team_id');
    }


    public function player()
    {
        return $this->belongsTo(User::class, 'player_id');
    }
}
