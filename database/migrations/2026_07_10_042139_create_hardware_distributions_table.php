<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hardware_distributions', function (Blueprint $table) {
            $table->id();
            
            // 配布対象のハードウェアへの外部キー
            // どのPC/スマートデバイスを配布するかを記録
            $table->foreignId('hardware_id')->nullable()->constrained('hardwares')->onDelete('set null');

            // 配布依頼のステータス
            $table->string('status')->default('申請中'); // 申請中, 配布完了など

            // 利用者情報
            $table->string('employee_number'); // 社員番号
            $table->string('applicant_name');  // 氏名
            $table->string('department');      // 部署
            $table->string('location');        // 設置場所

            // 備考や補足が必要な場合
            $table->text('remarks')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hardware_distributions');
    }
};