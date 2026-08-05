<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Hardware extends Model
{
    use HasFactory;
    protected $table = 'hardwares';

    /**
     * マスアサインメント可能な属性
     */
    protected $fillable = [
        'category',
        'management_number',
        'manufacturer',
        'product_name',
        'model',
        'status',
        'serial_no',
        'purchase_source',
        'maintenance_deadline',
        'warranty_contact',
        'user_id',
        'employee_number',
        'applicant_name',
        'department',
        'location'  
    ];

    /**
     * ハードウェアの現在の割り当てを取得するリレーション
     */
    public function currentAssignment()
    {
        return $this->hasOne(\App\Models\HardwareAssignment::class)->latestOfMany();
    }
    
    /**
     * ハードウェアの所有者（ユーザー）を取得するリレーション
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }
}
