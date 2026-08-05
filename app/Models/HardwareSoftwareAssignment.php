<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HardwareSoftwareAssignment extends Model
{
    protected $fillable = ['hardware_assignment_id', 'software_id', 'usage_count'];

    // ソフトウェア情報へアクセス可能にする
    public function software()
    {
        return $this->belongsTo(Software::class);
    }
}