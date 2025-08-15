<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tournament_matches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tournament_id')->constrained('tournaments');
            $table->foreignId('round_id')->constrained('tournament_rounds');
            $table->foreignId('team_a_id')->constrained('tournament_teams');
            $table->foreignId('team_b_id')->constrained('tournament_teams');
            $table->foreignId('winner_id')->nullable()->constrained('tournament_teams');
            $table->foreignId('loser_id')->nullable()->constrained('tournament_teams');
            $table->datetime('match_datetime');
            $table->foreignId('pitch_id')->constrained('pitches');

            $table->enum('status', [
                'scheduled',
                'in_progress',
                'completed',
                'cancelled',
                'forfeit'
            ])->default('scheduled');

            $table->integer('team_a_score')->nullable();
            $table->integer('team_b_score')->nullable();

            // For bracket visualization
            $table->integer('match_number_in_round');
            $table->unsignedInteger('bracket_position');
            $table->foreignId('next_match_winner_id')->nullable()->constrained('tournament_matches');
            $table->foreignId('next_match_loser_id')->nullable()->constrained('tournament_matches'); // For double elimination
            $table->foreignId('group_id')->nullable()->constrained('tournament_groups');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournament_matches');
    }
};
