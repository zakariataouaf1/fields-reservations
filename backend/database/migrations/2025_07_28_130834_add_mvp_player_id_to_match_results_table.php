<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

    public function up(): void
    {
        Schema::table('match_results', function (Blueprint $table) {
            $table->foreignId('mvp_player_id')->nullable()->constrained('users')->after('result');
        });
    }

    public function down(): void
    {
        Schema::table('match_results', function (Blueprint $table) {
            //
        });
    }
};
