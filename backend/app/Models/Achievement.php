<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Achievement extends Model
{
    public $table = "achievements";
    public function users()
    {
        return $this->belongsToMany(User::class, 'user_achievements')
            ->withPivot('achieved_at');
    }
}
