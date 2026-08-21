<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SoftwareRdRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'software_id',
        'status',
        'request_type',
        'manufacturer',
        'product_name',
        'version',
        'serial_no',            // 追加
        'license_key',
        'license_count',
        'login_id',             // 追加
        'password',             // 追加
        'purchase_source',      // 追加
        'maintenance_deadline',
        'warranty_contact',     // 追加
        'employee_number',
        'name',
        'department',
        'reason',
        'is_hidden',
    ];

    // ソフトウェアモデルとのリレーション（必要に応じて）
    public function software()
    {
        return $this->belongsTo(Software::class);
    }

    // ユーザーモデルとのリレーション（必要に応じて）
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}