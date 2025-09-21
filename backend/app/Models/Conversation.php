<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Conversation extends Model
{
    protected $fillable = ['type', 'name', 'photo', 'settings'];

    protected $casts = [
        'settings' => 'array',
    ];

    public function participants()
    {
        return $this->belongsToMany(User::class, 'conversation_participants')
            ->withTimestamps()
            ->withPivot(['joined_at', 'left_at', 'is_admin']);
    }
    public function messages()
    {
        return $this->hasMany(Message::class);
    }

    public function last_message()
    {
        return $this->hasOne(Message::class, 'conversation_id')
            ->latestOfMany('created_at');
    }
}
