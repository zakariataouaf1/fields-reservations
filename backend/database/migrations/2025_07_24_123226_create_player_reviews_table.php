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
        Schema::create('player_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reviewer_id')->constrained('users')->onDelete('cascade');

            // Who is being reviewed (another player)
            $table->foreignId('reviewed_user_id')->constrained('users')->onDelete('cascade');

            // Star rating (1 to 5)
            $table->unsignedTinyInteger('rating');

            // Optional comment
            $table->text('comment')->nullable();

            $table->timestamps();

            // Optional: one review per reviewer-reviewee pair
            $table->unique(['reviewer_id', 'reviewed_user_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('player_reviews');
    }
};
