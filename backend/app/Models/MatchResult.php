<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MatchResult extends Model
{
    protected $fillable = [
        'match_id',
        'team_a_score',
        'team_b_score',
        'result',
        'notes'
    ];

    public function match()
    {
        return $this->belongsTo(Matche::class, 'match_id');
    }
}
