<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\HardwareAssignment;
use App\Models\NetworkDevice;
use App\Traits\HasNetworkRanges;

class NetworkApprovalController extends Controller
{
    use HasNetworkRanges;

    // 申請一覧・承認画面
    public function index(Request $request)
    {
        // 完了（completed）およびクローズ（closed）以外の進行中などの申請のみを取得する
        $requests = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('request_type', ['network', 'network_return'])
            ->whereNotIn('status', ['completed', 'closed'])
            ->latest()
            ->get();

        $requests->each(function ($item) {
            if ($item->request_type === 'network_return') {
                $managementNumber = $item->hardware?->management_number;
                if ($managementNumber) {
                    $networkDevice = NetworkDevice::where('management_number', $managementNumber)->first();
                    if ($networkDevice) {
                        if (empty($item->assigned_ip)) {
                            $item->assigned_ip = $networkDevice->ip_address;
                        }
                        if (empty($item->assigned_table)) {
                            $item->assigned_table = $networkDevice->category;
                        }
                    }
                }
            }

            if (empty($item->assigned_ip) && !empty($item->ip_id)) {
                $item->assigned_ip = $item->ip_id;
            } elseif (empty($item->ip_id) && !empty($item->assigned_ip)) {
                $item->ip_id = $item->assigned_ip;
            }

            $item->available_firewall_ips = $this->getAvailableIps('firewall');
            $item->available_server_ips = $this->getAvailableIps('server');
            
            $category = $item->assigned_table ?? ($item->hardware?->category === 'server' ? 'server' : 'firewall');
            $item->available_ips = $this->getAvailableIps($category);
        });

        return Inertia::render('Admin/Network/NetworkRequestIndex', [
            'networkRequests' => $requests,
        ]);
    }

    // ① 「申請受領」ボタン押下時
    public function updateToProcessing($id)
    {
        $networkRequest = HardwareAssignment::findOrFail($id);
        
        $networkRequest->update([
            'status' => 'processing',
        ]);

        return redirect()->back()->with('success', '申請を受領しました。');
    }

    // ② モーダルからの「IPアドレス選定」保存処理
    public function updateIpSelection(Request $request, $id)
    {
        $selectedIp = $request->input('assigned_ip');

        $networkRequest = HardwareAssignment::findOrFail($id);

        $networkRequest->update([
            'status'         => 'ip_selected',
            'assigned_ip'    => $selectedIp,
            'assigned_table' => $request->assigned_table,
        ]);

        return redirect()->back()->with('success', 'IPアドレスを選定しました。');
    }

    // ③ 「IPアドレス登録」または「IPアドレス返却」ボタン押下時
    public function completeRegistration($id)
    {
        $networkRequest = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
        
        // 返却申請（network_return）の場合の処理
        if ($networkRequest->request_type === 'network_return') {
            $targetIp = $networkRequest->assigned_ip;
            if (empty($targetIp) && $networkRequest->hardware?->management_number) {
                $networkDevice = NetworkDevice::where('management_number', $networkRequest->hardware->management_number)->first();
                $targetIp = $networkDevice?->ip_address;
            }
            
            if ($targetIp) {
                // 該当するIPアドレスのNetworkDeviceを検索し、各項目を '-' に更新する
                $device = NetworkDevice::where('ip_address', $targetIp)->first();
                if ($device) {
                    $device->update([
                        'management_number' => '-',
                        'product_name'      => '-',
                        'location'          => '-',
                        'employee_number'   => '-',
                        'applicant_name'    => '-',
                        'department'        => '-',
                    ]);
                }
            }
        } else {
            // 通常の利用申請の場合
            $category = $networkRequest->assigned_table 
                ?? ($networkRequest->hardware?->category === 'server' ? 'server' : 'firewall');
                
            if ($category === 'FW下' || $category === 'ファイアウォール下') {
                $category = 'firewall';
            } elseif ($category === 'サーバー' || $category === 'サーバー室') {
                $category = 'server';
            }

            $targetIp = $networkRequest->assigned_ip ?? $networkRequest->ip_id;

            if ($targetIp) {
                $device = NetworkDevice::where('ip_address', $targetIp)->first();

                // hardwares テーブルの department を最優先で取得するように変数を定義
                $department = $networkRequest->hardware?->department 
                    ?? $networkRequest->user?->department 
                    ?? '-';

                $data = [
                    'category'          => $category,
                    'management_number' => $networkRequest->hardware?->management_number ?? '-',
                    'product_name'      => $networkRequest->hardware?->product_name ?? '-',
                    'location'          => $networkRequest->hardware?->location ?? '-',
                    'employee_number'   => $networkRequest->user?->employee_number ?? '-',
                    'applicant_name'    => $networkRequest->applicant_name ?? $networkRequest->user?->name ?? '-',
                    'department'        => $department,
                ];

                if ($device) {
                    $device->update($data);
                } else {
                    NetworkDevice::create(array_merge([
                        'ip_address' => $targetIp,
                    ], $data));
                }
            }
        }

        $networkRequest->update([
            'status' => 'completed',
        ]);

        $message = $networkRequest->request_type === 'network_return' 
            ? 'IPアドレスを返却（クリア）し、処理を完了しました。' 
            : 'IPアドレスを管理台帳に登録し、処理を完了しました。';

        return redirect()->back()->with('success', $message);
    }

    // 却下・削除処理
    public function destroy($id)
    {
        $networkRequest = HardwareAssignment::findOrFail($id);
        $networkRequest->delete();

        return redirect()->back()->with('success', 'ネットワーク申請を削除しました。');
    }
}