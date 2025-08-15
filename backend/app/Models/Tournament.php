<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tournament extends Model
{
    public $fillable = ['tournament_image', 'owner_id', 'pitch_id', 'name', 'format', 'team_size', 'max_teams', 'registration_start', 'registration_end', 'tournament_start', 'tournament_end', 'status', 'created_at', 'updated_at'];
}
