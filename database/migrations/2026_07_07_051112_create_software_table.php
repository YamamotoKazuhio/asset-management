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
        Schema::create('softwares', function (Blueprint $table) {
            $table->id();
                $table->string('management_number')->unique();
                $table->string('maker');
                $table->string('product_name');
                $table->string('version')->nullable();
                $table->string('serial_no')->nullable();
                $table->integer('total_licenses');    // ライセンス数
                $table->integer('used_licenses')->default(0); // 使用数
                $table->string('login_id')->nullable();
                $table->string('password')->nullable();
                $table->string('purchase_source')->nullable();
                $table->date('warranty_expiry')->nullable();
                $table->string('warranty_contact')->nullable();
                $table->timestamps();
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('software');
    }
};
