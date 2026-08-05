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
        Schema::create('hardware_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hardware_id')->constrained('hardwares'); // どのPCか
            $table->foreignId('user_id')->constrained('users');     // 誰が申請したか
            $table->string('request_type');                 // 'distribution'(配布) or 'return'(返却)
            $table->string('status')->default('pending');   // pending, approved, working, completed
            $table->json('applicant_info');                 // 部署名、氏名、メールなどを保持
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hardware_assignments');
    }
};
