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
    Schema::create('software_rd_requests', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete();
        $table->foreignId('software_id')->nullable()->constrained('softwares')->nullOnDelete();
        $table->string('status')->default('pending');
        $table->string('request_type');
        $table->string('manufacturer');
        $table->string('product_name');
        $table->string('license_key')->nullable();
        $table->integer('license_count')->nullable();
        $table->date('maintenance_deadline')->nullable();
        $table->string('employee_number')->nullable();
        $table->string('name')->nullable();
        $table->string('department')->nullable();
        $table->text('reason')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('software_rd_requests');
    }
};
