<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Asset extends Model
{
    // 一括代入を許可する項目を配列で指定
    protected $fillable = [
        'management_number',
        'category',
        'maker',
        'product_name',
        'model',
        'serial_number',
        'purchase_source',
        'warranty_expiry',
        'warranty_contact',
        'status',
    ];
}
