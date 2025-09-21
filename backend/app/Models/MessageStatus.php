<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MessageStatus extends Model
{
    public $fillable = ["message_id", "user_id", "status", "status_updated", "created_at", "updated_at"];
    public $table = "message_status";
}
