<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('software_rd_requests', function (Blueprint $table) {
            $table->boolean('is_hidden')->default(false)->after('status'); // status カラムの後ろに追加する例
    });
}

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::table('software_rd_requests', function (Blueprint $table) {
            $table->dropColumn('is_hidden');
        });
    }
};
