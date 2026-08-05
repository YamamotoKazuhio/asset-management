<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NetworkDevice extends Model
{
    protected $fillable = [
        'ip_address',
        'category',
        'management_number',
        'port_no',
        'device_name',
        'location',
        'employee_number',
        'applicant_name',
        'department',
    ];
}
