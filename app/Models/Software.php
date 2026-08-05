<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Software extends Model
{
    protected $table = 'softwares';
    protected $fillable = [
        'management_number',
        'maker',
        'product_name',
        'version',
        'serial_no',
        'total_licenses',
        'used_licenses',
        'login_id',
        'password',
        'purchase_source',
        'warranty_expiry',
        'warranty_contact',
        'employee_number', // 追加：社員番号をホワイトリストに登録
    ];

    // 残数を自動計算して取得
    public function getRemainingLicensesAttribute()
    {
        return $this->total_licenses - $this->used_licenses;
    }

    // JSON変換時に残数を含める
    protected $appends = ['remaining_licenses'];

    public function assignments()
    {
        // 誰がこのソフトを使っているかの履歴を取得
        return $this->hasMany(SoftwareAssignment::class, 'software_id');
    }

    //ライセンスに空きがあるかを判定するメソッド
    public function hasAvailableLicenses()
    {
        // total_licenses - used_licenses が 0 より大きければ true
        return ($this->total_licenses - $this->used_licenses) > 0;
    }
}