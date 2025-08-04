<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PitchImage extends Model
{
    public function pitch()
    {
        return $this->belongsTo(Pitch::class, 'pitch_id');
    }
}
