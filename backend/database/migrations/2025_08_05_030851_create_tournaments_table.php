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
        Schema::create('tournaments', function (Blueprint $table) {
            $table->id();
            $table->string('tournament_image')->nullable();
            $table->foreignId('owner_id')->constrained('users');
            $table->foreignId('pitch_id')->constrained('pitches');
            $table->string('name');
            $table->string('format');
            $table->integer('team_size');
            $table->integer('max_teams');

            // registration period
            $table->boolean('has_group_stage')->default(false);
            $table->datetime('registration_start');
            $table->datetime('registration_end');
            $table->datetime('tournament_start');
            $table->datetime('tournament_end')->nullable();


            $table->enum('status', [
                'pending',          // before registration starts
                'registration',     // registration open
                'preparing',        // registration closed, brackets being prepared (random)
                'ongoing',         // matches are being played
                'completed'        // finished
            ])->default('pending');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tournaments');
    }
};
