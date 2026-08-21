<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Hardware;
use App\Models\HardwareAssignment;
use App\Models\NetworkDevice;
use Illuminate\Support\Facades\Auth;

class EquipmentOwnedController extends Controller
{
    /**
     * ユーザーの保有機器一覧を表示する（ホーム画面）
     */
    public function index()
    {
        $userId = Auth::id();

        // 1. user_id が一致し、かつステータスが「未設置」ではないもの、
        //    または現在進行形のアサインに紐づくものを取得
        $myHardwares = Hardware::where('user_id', $userId)
            ->where('status', '!=', '未設置')
            ->orWhereHas('currentAssignment', function ($q) use ($userId) {
                $q->where('user_id', $userId)
                  ->whereNotIn('status', ['完了', '対応完了', '作業完了', 'completed']);
            })
            ->get();

        // 保有機器データを要求された項目に整形
        $formattedHardwares = $myHardwares->map(function ($hw) {
            $ipAddress = '-';
            if (!empty($hw->ip_id)) {
                $networkDevice = NetworkDevice::find($hw->ip_id);
                $ipAddress = $networkDevice?->ip_address ?? '-';
            } elseif (!empty($hw->management_number)) {
                $networkDevice = NetworkDevice::where('management_number', $hw->management_number)->first();
                $ipAddress = $networkDevice?->ip_address ?? '-';
            }

            return [
                'id'                   => $hw->id,
                'management_number'    => $hw->management_number ?? '-',
                'manufacturer'         => $hw->manufacturer ?? '-',
                'product_name'         => $hw->product_name ?? '-',
                'model'                => $hw->model ?? '-',
                'serial_no'            => $hw->serial_no ?? '-',
                'location'             => $hw->location ?? '-',
                'ip_address'           => $ipAddress,
                'maintenance_deadline' => $hw->maintenance_deadline ?? '-',
            ];
        });

        // ログインユーザーのハードウェア申請データを取得
        $assignments = HardwareAssignment::with(['hardware'])
            ->where('user_id', $userId)
            ->latest()
            ->get();

        // 申請データをフロントエンドで表示しやすい形に整形
        $requests = $assignments->map(function ($assignment) {
            $data = $assignment->applicant_info ?? [];
            return [
                'id'                   => $assignment->id,
                'status'               => $assignment->status,
                'request_type'         => $assignment->request_type ?? ($data['request_type'] ?? '通常'),
                'category'             => $data['category'] ?? ($data['category'] ?? '未分類'),
                'manufacturer'         => $data['manufacturer'] ?? '-',
                'product_name'         => $data['product_name'] ?? '-',
                'model'                => $data['model'] ?? '-',
                'serial_no'            => $data['serial_no'] ?? '-',
                'maintenance_deadline' => $data['maintenance_deadline'] ?? '-',
                'created_at'           => $assignment->created_at->format('Y-m-d H:i'),
            ];
        });

        return inertia('User/EquipmentOwned_List', [
            'myHardwares' => $formattedHardwares,
            'requests'    => $requests,
        ]);
    }

    /**
     * /requests/pc-sd/my-list に対応する保有機器一覧表示メソッド
     */
    public function myList()
    {
        $userId = Auth::id();

        $myHardwares = Hardware::where('user_id', $userId)
            ->where('status', '!=', '未設置')
            ->orWhereHas('currentAssignment', function ($q) use ($userId) {
                $q->where('user_id', $userId)
                  ->whereNotIn('status', ['完了', '対応完了', '作業完了', 'completed']);
            })
            ->get();

        $formattedHardwares = $myHardwares->map(function ($hw) {
            $ipAddress = '-';
            if (!empty($hw->ip_id)) {
                $networkDevice = NetworkDevice::find($hw->ip_id);
                $ipAddress = $networkDevice?->ip_address ?? '-';
            } elseif (!empty($hw->management_number)) {
                $networkDevice = NetworkDevice::where('management_number', $hw->management_number)->first();
                $ipAddress = $networkDevice?->ip_address ?? '-';
            }

            return [
                'id'                   => $hw->id,
                'management_number'    => $hw->management_number ?? '-',
                'manufacturer'         => $hw->manufacturer ?? '-',
                'product_name'         => $hw->product_name ?? '-',
                'model'                => $hw->model ?? '-',
                'serial_no'            => $hw->serial_no ?? '-',
                'location'             => $hw->location ?? '-',
                'ip_address'           => $ipAddress,
                'maintenance_deadline' => $hw->maintenance_deadline ?? '-',
            ];
        });

        return inertia('User/EquipmentOwned_List', [
            'myHardwares' => $formattedHardwares,
        ]);
    }
}