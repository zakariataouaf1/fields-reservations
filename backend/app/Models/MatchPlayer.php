<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MatchPlayer extends Model
{
    protected $fillable = ['match_id', 'player_id', 'team', 'joined_at', 'is_confirmed'];

    public function match()
    {
        return $this->belongsTo(Matche::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
