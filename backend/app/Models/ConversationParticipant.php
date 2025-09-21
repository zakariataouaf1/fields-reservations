<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ConversationParticipant extends Model
{
    protected $fillable = ['conversation_id', 'user_id', 'joined_at', 'left_at', 'is_admin'];

    public function conversation()
    {
        return $this->belongsTo(Conversation::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function chatSettings()
    {
        return $this->hasOne(UserChatSetting::class, 'user_id', 'user_id')
            ->where('conversation_id', $this->conversation_id);
    }
}
