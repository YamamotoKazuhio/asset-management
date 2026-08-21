<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HardwareAssignment extends Model
{
    protected $fillable = [
        'hardware_id',
        'user_id',
        'status',
        'location',
        'request_type',
        'applicant_info',
        'ip_id',
        'assigned_ip',
        'assigned_table',
        'user_hidden_at',
    ];

    protected $casts = [
        'applicant_info' => 'array',
    ];

    // 申請は一つのハードウェアに紐づく
    public function hardware()
    {
        return $this->belongsTo(Hardware::class);
    }

    // 申請は一人のユーザーに紐づく
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    // IP（ネットワーク機器）とのリレーション
    public function ipDevice()
    {
        return $this->belongsTo(NetworkDevice::class, 'ip_id');
    }

    // コントローラー側で呼び出されている networkDevice のエイリアス
    public function networkDevice()
    {
        return $this->belongsTo(NetworkDevice::class, 'ip_id');
    }

    // 申請には複数のソフトウェアが紐づく（中間テーブル経由）
    public function softwareAssignments()
    {
        return $this->hasMany(HardwareSoftwareAssignment::class);
    }
}