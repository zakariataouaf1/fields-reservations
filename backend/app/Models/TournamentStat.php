<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentStat extends Model
{
    public $fillable = ['goals', 'assists', 'player_id'];
}
