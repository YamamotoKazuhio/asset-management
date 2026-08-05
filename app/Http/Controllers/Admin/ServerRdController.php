<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NetworkDevice;
use App\Models\ServerRdRequest;
use App\Models\Hardware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ServerRdController extends Controller
{
    /**
     * サーバー・ネットワーク機器の登録・撤去申請一覧画面を表示（/admin/distributions/server-nw/detail-index）
     */
    public function detailIndex(Request $request)
    {
        $rdRequests = ServerRdRequest::with(['hardware', 'user'])
            ->latest()
            ->get();
        
        $availableIps = NetworkDevice::all();
        $ipMap = $availableIps->keyBy('id');
        $waitingHardwares = Hardware::where('status', '未設置')->get();

        $formattedAssignments = $rdRequests->values()->map(function ($rdRequest) use ($availableIps) {
            $hardware = $rdRequest->hardware;
            
            $statusRaw = trim((string)($rdRequest->status ?? ''));
            $displayType = $rdRequest->request_type ?? '新設・変更';
            
            $statusLabel = match ($statusRaw) {
                'pending', '申請受領待ち' => '申請受領待ち',
                'processing', '対応中' => '対応中',
                'approval_pending', '承認待ち' => '承認待ち',
                'completed', '完了', '作業完了' => '完了',
                'return_pending', '返却申請中' => '返却申請中',
                default => $statusRaw !== '' ? $statusRaw : '申請受領待ち',
            };

            $networkDevice = null;
            if ($hardware?->management_number) {
                $networkDevice = $availableIps->firstWhere('management_number', $hardware->management_number);
            } elseif (isset($rdRequest->management_number)) {
                $networkDevice = $availableIps->firstWhere('management_number', $rdRequest->management_number);
            }

            // メーカー、製品名、モデル、シリアル番号のフォールバック処理
            $makerVal = $rdRequest->manufacturer ?? $rdRequest->maker ?? $hardware?->manufacturer ?? '-';
            $productNameVal = $rdRequest->product_name ?? $hardware?->product_name ?? '-';
            $modelVal = $rdRequest->model ?? $hardware?->model ?? '-';
            $serialVal = $rdRequest->serial_no ?? $rdRequest->serial_number ?? $hardware?->serial_no ?? $hardware?->serial_number ?? '-';
            
            // 保守期限の取得（申請側の値を優先し、なければハードウェア側を確認）
            $rawMaint = $rdRequest->getRawOriginal('maintenance_deadline') 
                ?? $rdRequest->maintenance_deadline 
                ?? $hardware?->maintenance_deadline 
                ?? null;

            $maintVal = '-';
            if (!empty($rawMaint)) {
                try {
                    // すでに文字列で 'Y-m-d' の形式であればそのまま、そうでなければパース
                    $maintVal = $rawMaint instanceof Carbon ? $rawMaint->format('Y-m-d') : Carbon::parse($rawMaint)->format('Y-m-d');
                } catch (\Exception $e) {
                    $maintVal = (string)$rawMaint;
                }
            }

            return [
                'id' => $rdRequest->id,
                'management_number' => $hardware?->management_number ?? $rdRequest->management_number ?? '未発番',
                'request_type' => $displayType,
                'urgency' => $rdRequest->urgency ?? '通常',
                'maker' => $makerVal, 
                'product_name' => $productNameVal, 
                'model' => $modelVal, 
                'serial_number' => $serialVal, 
                'maintenance_deadline' => $maintVal, // フロントエンドが参照する可能性を考慮して追加
                'maintenance_expiry' => $maintVal,   // 既存のキーも維持
                'employee_number' => $rdRequest->user?->employee_number ?? $rdRequest->employee_number ?? '-', 
                'user_name' => $rdRequest->user?->name ?? $rdRequest->applicant_name ?? $rdRequest->user_name ?? '-', 
                'status' => $rdRequest->status,
                'status_label' => $statusLabel,
                'user' => $rdRequest->user,
                'hardware' => $hardware,
                'hardware_id' => $rdRequest->hardware_id ?? null,
                'ip_id' => $rdRequest->ip_id ?? $networkDevice?->id,
                'ip_address' => $networkDevice?->ip_address ?? null,
                'assigned_table' => $rdRequest->assigned_table ?? null,
                'applicant_info' => $rdRequest->toArray(),
            ];
        });

        return Inertia::render('Admin/Hardwares/Distributions/Server-NW/ServerNwIndex', [
            'distributions' => [
                'data' => $formattedAssignments
            ],
            'availableIps' => $availableIps,
            'availableHardwares' => $waitingHardwares,
        ]);
    }

    /**
     * サーバー・NW機器 申請の編集画面を表示する
     */
    public function edit($id)
    {
        $assignment = ServerRdRequest::with(['hardware', 'user'])->findOrFail($id);

        return Inertia::render('Admin/Hardwares/Distributions/Server-NW/ServerNwIndex_Edit', [
            'assignment' => [
                'id' => $assignment->id,
                'applicant_info' => $assignment->toArray(),
            ],
        ]);
    }

    /**
     * サーバー・NW機器 申請の更新処理を行う
     */
    public function update(Request $request, $id)
    {
        $rdRequest = ServerRdRequest::findOrFail($id);

        $rdRequest->update([
            'request_type' => $request->input('request_type'),
            'employee_number' => $request->input('employee_number'),
            'manufacturer' => $request->input('manufacturer'),
            'product_name' => $request->input('product_name'),
            'model' => $request->input('model'),
            'serial_no' => $request->input('serial_no'),
            'maintenance_deadline' => $request->input('maintenance_deadline'),
        ]);

        return redirect()->route('admin.distributions.server-nw.detail-index')
            ->with('success', '申請内容を更新しました。');
    }
}