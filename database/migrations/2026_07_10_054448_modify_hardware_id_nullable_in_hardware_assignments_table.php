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
        Schema::table('hardware_assignments', function (Blueprint $table) {
            // hardware_id を NULL 許可に変更
            $table->foreignId('hardware_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('hardware_assignments', function (Blueprint $table) {
            // 元に戻す場合（必要な場合のみ）
            $table->foreignId('hardware_id')->nullable(false)->change();
        });
    }
};