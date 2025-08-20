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
        Schema::table('tournament_group_match_schedule', function (Blueprint $table) {
            $table->date('match_date')->nullable()->after('matchday');
        });
    }

    public function down(): void
    {
        Schema::table('tournament_group_match_schedule', function (Blueprint $table) {
            $table->dropColumn('match_date');
        });
    }
};
