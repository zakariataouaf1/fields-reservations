<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TournamentMatch extends Model
{
    public $fillable = ['tournament_id', 'round_id', 'team_a_id', 'team_b_id', 'winner_id', 'loser_id', 'match_datetime', 'pitch_id', 'status', 'team_a_score', 'team_b_score', 'match_number_in_round', 'bracket_position', 'next_match_loser_id', 'next_match_winner_id', 'group_id'];
}
