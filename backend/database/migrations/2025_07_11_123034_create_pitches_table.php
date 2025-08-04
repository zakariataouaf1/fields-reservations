<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('pitches', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('address');
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->decimal('price_per_hour', 10, 2);
            $table->string('photo')->nullable();
            $table->json('facilities')->nullable(); // amenities like parking, changing rooms, etc.
            $table->boolean('is_active')->default(true);
            $table->foreignId('city_id')->constrained('cities');
            $table->foreignId('owner_id')->constrained('users'); // pitch owner
            $table->string('format'); // e.g. "11v11", "7v7", "Futsal"
            $table->boolean("seating_available");
            $table->string('surface_type'); // e.g. "artificial", "natural", "futsal"
            $table->string('sheltered'); // e.g. "open", "semi", "indoor"
            $table->boolean('cameras')->nullable(); // e.g. "yes", "no" or number of cameras
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pitches');
    }
};
