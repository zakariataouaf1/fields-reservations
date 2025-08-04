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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->string('payment_id')->unique();
            $table->foreignId('match_id')->constrained('matches');
            $table->foreignId('host_id')->constrained('users'); // only the host pays
            $table->decimal('amount', 10, 2);
            $table->enum('payment_method', ['card', 'cash', 'bank_transfer', 'wallet']);
            $table->enum('status', ['pending', 'completed', 'failed', 'refunded']);
            $table->string('transaction_id')->nullable();
            $table->json('payment_details')->nullable(); // gateway response
            $table->datetime('paid_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
