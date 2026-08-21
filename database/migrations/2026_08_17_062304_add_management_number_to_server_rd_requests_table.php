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
        Schema::table('server_rd_requests', function (Blueprint $table) {
            // 必要に応じてカラムの位置（afterなど）を調整してください
            $table->string('management_number')->nullable()->after('hardware_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('server_rd_requests', function (Blueprint $table) {
            $table->dropColumn('management_number');
        });
    }
};