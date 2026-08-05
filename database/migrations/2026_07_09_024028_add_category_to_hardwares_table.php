<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('hardwares', function (Blueprint $table) {
            // management_number の後ろに category カラムを追加
            $table->string('category', 50)->after('management_number');
        });
    }

    public function down()
    {
        Schema::table('hardwares', function (Blueprint $table) {
            $table->dropColumn('category');
        });
    }
};
