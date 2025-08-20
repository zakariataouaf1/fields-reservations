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
        Schema::table('tournament_stats', function (Blueprint $table) {
            // Drop existing unique constraint
            $table->dropUnique(['match_id', 'player_id']);
            // Drop columns
            $table->dropColumn(['match_id', 'notes']);
            // Add new unique constraint on player_id
            $table->unique('player_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tournament_stats', function (Blueprint $table) {
            $table->dropUnique(['player_id']);
            $table->foreignId('match_id')->constrained('tournament_matches');
            $table->text('notes')->nullable();
            $table->unique(['match_id', 'player_id']);
        });
    }
};
