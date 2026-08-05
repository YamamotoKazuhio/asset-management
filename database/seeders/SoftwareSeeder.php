<?php

namespace Database\Seeders;

use App\Models\Software;
use Illuminate\Database\Seeder;

class SoftwareSeeder extends Seeder
{
    public function run()
    {
        for ($i = 1; $i <= 10; $i++) {
            Software::create([
                'management_number' => 'SW-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'maker' => 'ソフトメーカー' . $i, 
                'product_name' => 'ソフト製品名' . $i,
                'version' => '1.' . $i,
                'serial_no' => 'SN-' . bin2hex(random_bytes(4)),
                'total_licenses' => 5, 
                'used_licenses' => 0,
                'login_id' => 'user' . $i, 
                'password' => bcrypt('password' . $i),
                'purchase_source' => '購入先' . $i, 
                'warranty_expiry' => now()->addYear()->format('Y-m-d'), 
                'warranty_contact' => 'contact@example.com', 
            ]);
        }

        // 指定された個別レコードを追加
        Software::create([
            'management_number' => 'SW-101',
            'maker' => 'Microsoft',
            'product_name' => 'Windows 11 Enterprise',
            'version' => '25H2',
            'serial_no' => null,
            'total_licenses' => 100,
            'used_licenses' => 0,
            'login_id' => 'user11',
            'password' => null,
            'purchase_source' => '購入先11',
            'warranty_expiry' => '2030-12-15',
            'warranty_contact' => '0120-00-0000',
            'created_at' => '2026-07-16 08:45:12',
            'updated_at' => '2026-07-21 00:29:39',
        ]);
    }
}