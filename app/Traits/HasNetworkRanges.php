<?php

namespace App\Traits;

use App\Models\NetworkDevice;

trait HasNetworkRanges
{
    protected $ranges = [
        'network'  => ['min' => '10.10.10.1', 'max' => '10.10.10.255'],
        'server'   => ['min' => '10.10.20.1', 'max' => '10.10.20.255'],
        'firewall' => ['min' => '10.100.10.1', 'max' => '10.100.10.255'],
    ];

    /**
     * 指定されたカテゴリの空きIPアドレス一覧を算出する
     */
    protected function getAvailableIps($category)
    {
        if (!isset($this->ranges[$category])) {
            return [];
        }

        $startLong = ip2long($this->ranges[$category]['min']);
        $endLong = ip2long($this->ranges[$category]['max']);

        $allIps = [];
        for ($i = $startLong; $i <= $endLong; $i++) {
            $allIps[] = long2ip($i);
        }

        // 【変更点】
        // 単にレコードが存在するだけでなく、「管理番号（management_number）が入力されている（空ではない）」ものを「使用中（除外対象）」とする
        $registeredIps = NetworkDevice::where('category', $category)
            ->where(function ($query) {
                $query->whereNotNull('management_number')
                      ->where('management_number', '!=', '-')
                      ->where('management_number', '!=', '');
            })
            ->pluck('ip_address')
            ->toArray();

        return array_values(array_diff($allIps, $registeredIps));
    }
}