<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MatchMessage extends Model
{
    protected $fillable = [
        'match_id',
        'user_id',
        'sender_name',
        'message',
        'avatar',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the match that owns the message
     */
    public function match()
    {
        return $this->belongsTo(Matche::class);
    }

    /**
     * Get the user that sent the message
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
