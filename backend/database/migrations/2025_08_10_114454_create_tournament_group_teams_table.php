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
        Schema::create('tournament_group_teams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_id')->constrained('tournament_groups');
            $table->foreignId('team_id')->constrained('tournament_teams');
            $table->timestamps();

            $table->unique(['group_id', 'team_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournament_group_teams');
    }
};
