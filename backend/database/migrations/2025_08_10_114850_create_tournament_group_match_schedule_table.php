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
        Schema::create('tournament_group_match_schedule', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained('tournament_groups');
            $table->foreignId('team_a_id')->constrained('tournament_teams');
            $table->foreignId('team_b_id')->constrained('tournament_teams');
            $table->integer('matchday'); // Which matchday/round within the group
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournament_group_match_schedule');
    }
};
