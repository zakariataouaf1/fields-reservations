<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;



class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'username',
        'email',
        'phone',
        'photo',
        'password',
        'user_type',
        'is_active',
        'position',
        'specific_position',
        'nationality_code',
        'height',
        'weight',
        'preferred_foot',
        'birth_date',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function hostedMatches()
    {
        return $this->hasMany(Matche::class, 'user_id');
    }

    public function achievements()
    {
        return $this->belongsToMany(Achievement::class, 'user_achievements')
            ->withPivot('achieved_at');
    }
    public function matches()
    {
        return $this->belongsToMany(Matche::class, 'match_players', 'player_id', 'match_id')
            ->withPivot('team', 'joined_at', 'is_confirmed')
            ->withTimestamps();
    }
    public function playerStats()
    {
        return $this->hasMany(\App\Models\PlayerStat::class, 'player_id');
    }
    public function matchPlayers()
    {
        return $this->hasMany(\App\Models\MatchPlayer::class, 'player_id');
    }
    public function roles()
    {
        return $this->belongsToMany(Role::class);
    }

    public function hasRole($roleName)
    {
        return $this->roles()->where('name', $roleName)->exists();
    }

    public function tournamentTeams()
    {
        return $this->belongsToMany(TournamentTeam::class, 'tournament_team_player', 'user_id', 'tournament_team_id');
    }
}
