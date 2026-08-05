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
        if (!Schema::hasTable('network_devices')) {
            Schema::create('network_devices', function (Blueprint $table) {
                $table->id();
                $table->string('ip_address')->unique();
                $table->string('category'); // network, server, firewall
                $table->string('management_number')->nullable();
                $table->string('port_no')->nullable(); // ネットワーク機器用
                $table->string('device_name')->nullable();
                $table->string('location')->nullable();
                $table->string('employee_number')->nullable();
                $table->string('applicant_name')->nullable();
                $table->string('department')->nullable();
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('network_devices');
    }
};