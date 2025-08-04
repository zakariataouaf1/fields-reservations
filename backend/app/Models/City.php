<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class City extends Model
{
    public $table = "cities";
    public function matches()
    {
        return $this->hasMany(Matche::class);
    }
}
