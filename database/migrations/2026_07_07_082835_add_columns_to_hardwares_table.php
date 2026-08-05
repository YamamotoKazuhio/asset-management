<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('hardwares', function (Blueprint $table) {
            //$table->string('management_number')->unique();
            //$table->string('manufacturer');
            //$table->string('product_name');
            //$table->string('model');
            //$table->date('maintenance_deadline');
        });
    }

    public function down()
    {
        Schema::table('hardwares', function (Blueprint $table) {
            $table->dropColumn(['management_number', 'manufacturer', 'product_name', 'model', 'maintenance_deadline']);
        });
    }
};
