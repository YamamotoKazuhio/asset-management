<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HardwareDistribution extends Model
{
    protected $fillable = [
        'hardware_id',
        'status',
        'employee_number',
        'applicant_name',
        'department',
        'location',
        'remarks'
    ];
}
