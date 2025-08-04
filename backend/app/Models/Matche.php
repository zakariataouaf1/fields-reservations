<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Matche extends Model
{
    public $table = "matches";
    protected $fillable = [
        'match_code',
        'pitch_id',
        'host_id',
        'match_date',
        'start_time',
        'end_time',
        'duration_hours',
        'max_players',
        'visibility',
        'password',
        'total_price',
        'payment_status',
        'match_status',
        'is_room_closed',
        'notes',
        'custom_size'
    ];
    public function pitch()
    {
        return $this->belongsTo(Pitch::class, 'pitch_id');
    }

    public function host()
    {
        return $this->belongsTo(User::class, 'host_id'); // assuming the host is saved in user_id
    }

    public function players()
    {
        return $this->belongsToMany(User::class, 'match_players', 'match_id', 'player_id')
            ->withPivot('team', 'joined_at', 'is_confirmed')
            ->withTimestamps();
    }

    public function result()
    {
        return $this->hasOne(MatchResult::class, 'match_id');
    }
}
