<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserAchievement extends Model
{
    public $table = 'user_achievements';
    public $fillable = ['user_id', 'achieved_at', 'achievement_id'];
    public $timestamps = false;
}
