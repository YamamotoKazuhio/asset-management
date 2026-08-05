<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('server_rd_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('hardware_id')->nullable()->constrained('hardwares')->nullOnDelete();
            $table->string('request_type'); // サーバー登録申請 / 滅却申請 など
            $table->string('status')->default('pending'); // pending, return_pending など
            $table->string('manufacturer')->nullable();
            $table->string('product_name')->nullable();
            $table->string('model')->nullable();
            $table->string('serial_no')->nullable();
            $table->date('maintenance_deadline')->nullable();
            $table->text('reason')->nullable(); // 滅却理由など
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('server_rd_requests');
    }
};