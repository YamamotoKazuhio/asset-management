<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\NetworkDevice;

class NetworkDeviceSeeder extends Seeder
{
    public function run(): void
    {
        $ranges = [
            'network'  => ['min' => '10.10.10.1',   'max' => '10.10.10.255'],
            'server'   => ['min' => '10.10.20.1',   'max' => '10.10.20.225'],
            'firewall' => ['min' => '10.100.10.1',  'max' => '10.100.10.255'],
        ];

        foreach ($ranges as $category => $range) {
            $startLong = ip2long($range['min']);
            $endLong = ip2long($range['max']);

            for ($i = $startLong; $i <= $endLong; $i++) {
                $ip = long2ip($i);

                NetworkDevice::firstOrCreate(
                    ['ip_address' => $ip],
                    [
                        'category'          => $category,
                        'management_number' => '', // 既存の必須カラム（空文字で初期化）
                        'location'          => '', // 既存の必須カラム（空文字で初期化）
                    ]
                );
            }
        }
    }
}