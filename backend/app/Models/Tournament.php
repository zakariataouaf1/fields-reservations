<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tournament extends Model
{
    protected $casts = [
        'has_group_stage' => 'boolean',
    ];

    public $fillable = ['tournament_image', 'owner_id', 'pitch_id', 'name', 'format', 'team_size', 'max_teams', 'registration_start', 'registration_end', 'tournament_start', 'tournament_end', 'status', 'created_at', 'updated_at'];

    public function teams()
    {
        return $this->hasMany(TournamentTeam::class, 'tournament_id');
    }
    public function tournamentTeams()
    {
        return $this->hasMany(TournamentTeam::class, 'tournament_id');
    }
}
