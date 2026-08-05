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
            $table->unsignedBigInteger('ip_id')->nullable()->after('status');
            $table->string('assigned_table')->nullable()->after('ip_id');
        });
    }

    /**
     * Reverse the migrations.
     */
        public function down(): void
    {
        Schema::table('hardware_assignments', function (Blueprint $table) {
            $table->dropColumn(['ip_id', 'assigned_table']);
        });
    }
};
