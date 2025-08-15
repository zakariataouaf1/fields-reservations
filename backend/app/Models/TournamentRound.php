<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentRound extends Model
{
    public $fillable = ['tournament_id', 'name', 'round_number', 'teams_required', 'round_type', 'is_active'];
    public function matches()
    {
        return $this->hasMany(TournamentMatch::class, 'round_id', 'id');
    }
}
