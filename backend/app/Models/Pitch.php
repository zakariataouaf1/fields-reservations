<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pitch extends Model
{
    protected $casts = [
        'facilities' => 'array',
    ];

    public function city()
    {
        return $this->belongsTo(City::class, 'city_id');
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }
    public function availabilities()
    {
        return $this->hasMany(PitchAvailability::class);
    }
    public function matches()
    {
        return $this->hasMany(Matche::class);
    }
    public function images()
    {
        return $this->hasMany(PitchImage::class, 'pitch_id');
    }
    public function user()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }
}
