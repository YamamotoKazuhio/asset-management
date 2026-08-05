<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SoftwareAssignment extends Model
{
    // 必要に応じて fillable を設定
    protected $fillable = [
        'software_id',    
        'user_id', 
        'software_id', 
        'usage_count',
        'assigned_at'
        // 他に必要なカラムがあれば追加
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // リレーション（必要であれば記述）
    public function software()
    {
        return $this->belongsTo(Software::class);
    }
}