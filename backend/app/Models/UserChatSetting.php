<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserChatSetting extends Model
{
    protected $table = 'user_chat_settings';
    protected $guarded = [];
    protected $dates = ['last_seen_at', 'last_message_read_at', 'typing_at'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function conversation()
    {
        return $this->belongsTo(Conversation::class);
    }
}
