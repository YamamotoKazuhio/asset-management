<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hardwares', function (Blueprint $table) {
            // 既存のカラムの後にこれらを追加（場所は適宜調整してください）
            $table->string('department')->nullable()->after('user_id');
            $table->string('location')->nullable()->after('department');
        });
}

public function down(): void
    {
        Schema::table('hardwares', function (Blueprint $table) {
            $table->dropColumn(['department', 'location']);
        });
    }
};
