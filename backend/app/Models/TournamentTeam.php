<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentTeam extends Model
{
    public $fillable = ["tournament_id", "captain_id", "team_name", "join_password", "is_public", "status"];
    public function users()
    {
        return $this->belongsToMany(User::class, 'tournament_team_players', 'team_id', 'player_id');
    }

    public function captain()
    {
        return $this->belongsTo(User::class, 'captain_id');
    }
}
