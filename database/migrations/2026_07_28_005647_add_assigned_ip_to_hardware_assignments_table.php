<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hardware_assignments', function (Blueprint $table) {
            // assigned_ip カラムがまだ存在しない場合のみ追加する
            if (!Schema::hasColumn('hardware_assignments', 'assigned_ip')) {
                $table->string('assigned_ip')->nullable()->after('ip_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('hardware_assignments', function (Blueprint $table) {
            if (Schema::hasColumn('hardware_assignments', 'assigned_ip')) {
                $table->dropColumn('assigned_ip');
            }
        });
    }
};