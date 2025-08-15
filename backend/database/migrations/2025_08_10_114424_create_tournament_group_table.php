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
        Schema::create('tournament_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tournament_id')->constrained('tournaments');
            $table->string('group_name'); // Group A, Group B, etc.
            $table->integer('group_order'); // 1, 2, 3... for sorting
            $table->integer('max_teams'); // How many teams per group
            $table->integer('teams_advance'); // How many teams advance from this group
            $table->timestamps();

            $table->unique(['tournament_id', 'group_name']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournament_groups');
    }
};
