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
        Schema::create('assets', function (Blueprint $table) {
            $table->id();
            $table->string('management_number')->unique(); // 管理番号
            $table->string('category'); // PC, モニター等
            $table->string('maker'); // メーカー
            $table->string('product_name'); // 製品名
            $table->string('model')->nullable(); // モデル
            $table->string('serial_number')->nullable(); // シリアルNo
            $table->string('purchase_source')->nullable(); // 購入先
            $table->date('warranty_expiry')->nullable(); // 保守期限
            $table->string('warranty_contact')->nullable(); // 保守連絡先
            $table->string('status')->default('stock'); // 在庫, 使用中, 修理中, 廃棄
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assets');
    }
};
