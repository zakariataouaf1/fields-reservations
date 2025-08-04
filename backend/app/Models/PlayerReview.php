<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlayerReview extends Model
{
    protected $table = 'player_reviews';

    protected $fillable = [
        'reviewer_id',
        'reviewed_user_id',
        'rating',
        'comment'
    ];

    protected $casts = [
        'rating' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    // Relationship to the reviewed user (who is being reviewed)
    public function reviewedUser()
    {
        return $this->belongsTo(User::class, 'reviewed_user_id');
    }
}
