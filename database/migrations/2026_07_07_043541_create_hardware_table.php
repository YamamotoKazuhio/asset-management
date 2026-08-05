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
        Schema::create('hardwares', function (Blueprint $table) {
            $table->id();
            $table->string('management_number')->unique();
            $table->string('manufacturer');
            $table->string('product_name');
            $table->string('model')->nullable();
            $table->string('serial_no')->nullable();
            $table->string('purchase_source')->nullable();
            $table->date('maintenance_deadline')->nullable();
            $table->string('warranty_contact')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hardware');
    }
};
