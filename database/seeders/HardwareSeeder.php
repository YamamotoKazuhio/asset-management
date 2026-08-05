<?php

namespace Database\Seeders;

use App\Models\Hardware;
use Illuminate\Database\Seeder;

class HardwareSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'pc'          => ['prefix' => 'PC', 'count' => 10],
            'smartdevice' => ['prefix' => 'SD', 'count' => 10],
            'server'      => ['prefix' => 'SV', 'count' => 10],
            'network'     => ['prefix' => 'NW', 'count' => 10],
        ];

        foreach ($categories as $categoryKey => $data) {
            for ($i = 1; $i <= $data['count']; $i++) {
                // 例: PC + 00001 = PC00001
                $managementNumber = $data['prefix'] . sprintf('%05d', $i);

                // カテゴリーが 'server' または 'network' の場合はステータスを '未設置' に、それ以外は '配布待ち' に設定
                $status = in_array($categoryKey, ['server', 'network']) ? '未設置' : '配布待ち';

                Hardware::create([
                    'management_number'    => $managementNumber,
                    'category'             => $categoryKey,
                    'manufacturer'         => 'サンプルメーカー',
                    'product_name'         => 'サンプル製品名 ' . $i,
                    'model'                => 'MODEL-' . $i,
                    'status'               => $status,
                    'serial_no'            => 'SN-' . bin2hex(random_bytes(5)),
                    'purchase_source'      => '購入元テスト',
                    'maintenance_deadline' => now()->addYear()->format('Y-m-d'),
                    'warranty_contact'     => '',
                ]);
            }
        }
    }
}