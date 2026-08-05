<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class License extends Model
{
    public function assets(): BelongsToMany
    {
        return $this->belongsToMany(Asset::class, 'asset_license');
    }
    // --- ここで自動計算ロジックを実装 ---
    // 現在の「使用数」を取得
    public function getUsedQuantityAttribute(): int
    {
        return $this->assets()->count();
    }

    // 現在の「残数」を算出
    public function getRemainingQuantityAttribute(): int
    {
        return $this->total_quantity - $this->used_quantity;
    }
}
