<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hardwares', function (Blueprint $table) {
            // ステータスを追加（デフォルト値を貸出用に設定）
            $table->string('status')->default('貸出用')->after('model');
        });
    }

    public function down(): void
    {
        Schema::table('hardwares', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
