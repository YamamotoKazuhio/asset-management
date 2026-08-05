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
        Schema::create('hardware_software_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hardware_assignment_id')->constrained()->onDelete('cascade'); // どの申請か
            $table->foreignId('software_id')->constrained('softwares'); // どのソフトか
            $table->integer('usage_count')->default(1);     // 使用数
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hardware_software_assignments');
    }
};
