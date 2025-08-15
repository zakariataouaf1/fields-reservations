<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentGroup extends Model
{
    public $fillable = ["tournament_id", "group_name", "group_order", 'max_teams', 'teams_advance'];
}
