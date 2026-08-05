<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('software_rd_requests', function (Blueprint $table) {
            $table->string('serial_no')->nullable()->after('version');
            $table->string('login_id')->nullable()->after('license_count');
            $table->string('password')->nullable()->after('login_id');
            $table->string('purchase_source')->nullable()->after('password');
            $table->string('warranty_contact')->nullable()->after('maintenance_deadline');
        });
    }

    public function down(): void
    {
        Schema::table('software_rd_requests', function (Blueprint $table) {
            $table->dropColumn([
                'serial_no',
                'login_id',
                'password',
                'purchase_source',
                'warranty_contact',
            ]);
        });
    }
};