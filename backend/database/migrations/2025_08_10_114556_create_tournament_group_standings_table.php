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
        Schema::create('tournament_group_standings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained('tournament_groups');
            $table->foreignId('team_id')->constrained('tournament_teams');

            // Match statistics
            $table->integer('matches_played')->default(0);
            $table->integer('wins')->default(0);
            $table->integer('draws')->default(0);
            $table->integer('losses')->default(0);
            $table->integer('goals_for')->default(0);
            $table->integer('goals_against')->default(0);
            $table->integer('goal_difference')->default(0);
            $table->integer('points')->default(0);

            // Position in group
            $table->integer('position')->default(0);
            $table->boolean('qualified')->default(false); // Did they advance?

            $table->timestamps();

            $table->unique(['group_id', 'team_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournament_group_standings');
    }
};
