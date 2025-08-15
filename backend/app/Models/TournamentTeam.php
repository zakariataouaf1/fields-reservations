<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentTeam extends Model
{
    public function tournament()
    {
        return $this->belongsTo(Tournament::class, 'tournament_id');
    }

    public function captain()
    {
        return $this->belongsTo(User::class, 'captain_id');
    }


    public function players()
    {
        return $this->belongsToMany(User::class, 'tournament_team_players', 'team_id', 'player_id')
            ->withPivot('team_id', 'player_id')
            ->select(
                'users.id',
                \DB::raw('CONCAT(users.first_name, " ", users.last_name) as player_name'),
                'users.username',
                'users.photo'
            );
    }
}
