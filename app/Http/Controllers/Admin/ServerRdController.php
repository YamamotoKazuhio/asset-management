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
     * サーバー・ネットワーク機器の履歴画面を表示
     */
    public function history(Request $request)
    {
        // 完了したステータス（'completed', '完了', '作業完了', '撤去完了' など）のデータを取得するよう絞り込みを追加
        $rdRequests = ServerRdRequest::with(['hardware', 'user'])
            ->whereIn('status', ['completed', '完了', '作業完了', '撤去完了', 'dispose_completed'])
            ->latest()
            ->get();
        
        $availableIps = NetworkDevice::all();
        $waitingHardwares = Hardware::where('status', '未設置')->get();

        $formattedAssignments = $rdRequests->values()->map(function ($rdRequest) use ($availableIps) {
            $hardware = $rdRequest->hardware;
            
            $statusRaw = trim((string)($rdRequest->status ?? ''));
            $displayType = $rdRequest->request_type ?? '新設・変更';
            
            $statusLabel = match ($statusRaw) {
                'pending', '申請受領待ち' => '申請受領待ち',
                'processing', '対応中' => '対応中',
                'approval_pending', '承認待ち' => '承認待ち',
                'completed', '完了', '作業完了', '撤去完了', 'dispose_completed' => '完了',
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
                'maintenance_deadline' => $maintVal, 
                'maintenance_expiry' => $maintVal,   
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
                'updated_at' => $rdRequest->updated_at,
            ];
        });

        return Inertia::render('Admin/Histories/Histories-SV-detail-index', [
            'histories' => $formattedAssignments,
            'title' => 'サーバー・ネットワーク機器 登録・滅却申請 履歴一覧',
        ]);
    }

    /**
     * サーバー・ネットワーク機器の登録・撤去申請一覧画面を表示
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
            
            // 保守期限の取得
            $rawMaint = $rdRequest->getRawOriginal('maintenance_deadline') 
                ?? $rdRequest->maintenance_deadline 
                ?? $hardware?->maintenance_deadline 
                ?? null;

            $maintVal = '-';
            if (!empty($rawMaint)) {
                try {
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
                'maintenance_deadline' => $maintVal, 
                'maintenance_expiry' => $maintVal,   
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

        return Inertia::render('Admin/Hardwares/Distributions/Server-detail/Index', [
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
        $serverRdRequest = ServerRdRequest::with(['hardware', 'user'])->findOrFail($id);

        $applicantInfo = $serverRdRequest->toArray();
        $applicantInfo['employee_number'] = $serverRdRequest->user?->employee_number ?? $serverRdRequest->employee_number;

        return Inertia::render('Admin/Hardwares/Distributions/Server-detail/Edit', [
            'serverRdRequest' => [
                'id' => $serverRdRequest->id,
                'request_type' => $serverRdRequest->request_type,
                'employee_number' => $serverRdRequest->user?->employee_number ?? $serverRdRequest->employee_number,
                'manufacturer' => $serverRdRequest->manufacturer,
                'product_name' => $serverRdRequest->product_name,
                'model' => $serverRdRequest->model,
                'serial_no' => $serverRdRequest->serial_no,
                'maintenance_deadline' => $serverRdRequest->maintenance_deadline,
                'user' => $serverRdRequest->user,
                'applicant_info' => $applicantInfo,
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
            'manufacturer' => $request->input('manufacturer'),
            'product_name' => $request->input('product_name'),
            'model' => $request->input('model'),
            'serial_no' => $request->input('serial_no'),
            'maintenance_deadline' => $request->input('maintenance_deadline'),
        ]);

        return redirect()->route('admin.distributions.server-nw.detail-index')
            ->with('success', '申請内容を更新しました。');
    }

    /**
     * サーバー・NW機器の申請データを削除する
     */
    public function destroy($id)
    {
        $rdRequest = ServerRdRequest::findOrFail($id);
        $rdRequest->delete();

        return redirect()->route('admin.distributions.server-nw.detail-index')
            ->with('success', '申請データを削除しました。');
    }

    /**
     * 申請受領待ちから「対応中」へステータスを進める
     */
    public function register($id)
    {
        $rdRequest = ServerRdRequest::findOrFail($id);
        
        $managementNumber = $rdRequest->management_number;
        if (empty($managementNumber) || $managementNumber === '未発番') {
            $latestHardwareNum = Hardware::where('management_number', 'LIKE', 'SV%')
                ->orderBy('management_number', 'desc')
                ->value('management_number');
                
            $latestRdNum = ServerRdRequest::where('management_number', 'LIKE', 'SV%')
                ->orderBy('management_number', 'desc')
                ->value('management_number');

            $maxNumberInt = 0;
            foreach ([$latestHardwareNum, $latestRdNum] as $num) {
                if ($num && preg_match('/SV(\d+)/', $num, $matches)) {
                    $val = intval($matches[1]);
                    if ($val > $maxNumberInt) {
                        $maxNumberInt = $val;
                    }
                }
            }

            $managementNumber = 'SV' . str_pad($maxNumberInt + 1, 5, '0', STR_PAD_LEFT);
        }

        $rdRequest->update([
            'status' => 'processing',
            'management_number' => $managementNumber,
        ]);

        return back()->with('success', 'ステータスを「対応中」に更新し、予定管理番号を発番しました。');
    }

    /**
     * 対応中・承認待ちから「完了」へステータスを進める
     */
    public function complete($id)
    {
        $rdRequest = ServerRdRequest::with(['hardware', 'user'])->findOrFail($id);
        
        $user = $rdRequest->user;
        $userId = $user?->id ?? $rdRequest->user_id ?? null;
        $employeeNumber = $user?->employee_number ?? $rdRequest->employee_number ?? null;
        $userName = $user?->name ?? $rdRequest->applicant_name ?? $rdRequest->user_name ?? null;

        if ($rdRequest->hardware) {
            $rdRequest->hardware->update([
                'status'           => '未設置',
                'user_id'          => $userId,
                'employee_number' => $employeeNumber,
                'applicant_name'  => $userName,
            ]);
        } elseif ($rdRequest->request_type === 'サーバー登録申請') {
            $latestManagementNumber = Hardware::where('management_number', 'LIKE', 'SV%')
                ->orderBy('management_number', 'desc')
                ->value('management_number');

            $nextNumberInt = 1;
            if ($latestManagementNumber && preg_match('/SV(\d+)/', $latestManagementNumber, $matches)) {
                $nextNumberInt = intval($matches[1]) + 1;
            }
            $generatedManagementNumber = 'SV' . str_pad($nextNumberInt, 5, '0', STR_PAD_LEFT);

            $hardware = Hardware::create([
                'management_number'    => $rdRequest->management_number ?? $generatedManagementNumber,
                'manufacturer'         => $rdRequest->manufacturer ?? $rdRequest->maker ?? '不明',
                'product_name'         => $rdRequest->product_name ?? '不明',
                'model'                => $rdRequest->model ?? '-',
                'serial_no'            => $rdRequest->serial_no ?? '-',
                'maintenance_deadline' => $rdRequest->maintenance_deadline,
                'status'               => '未設置',
                'category'             => $rdRequest->category ?? 'server',
                'user_id'              => $userId,
                'employee_number'      => $employeeNumber,
                'applicant_name'       => $userName,
            ]);

            $rdRequest->hardware_id = $hardware->id;
        }

        $rdRequest->update([
            'status' => 'completed',
            'hardware_id' => $rdRequest->hardware_id,
        ]);

        return back()->with('success', '申請を完了し、サーバー一覧へ反映しました。');
    }

    /**
     * 撤去申請の内容を消去して完了扱いにすうる
     */
    public function disposeServer($id)
    {
        $rdRequest = ServerRdRequest::findOrFail($id);
        
        $rdRequest->update([
            'status' => '撤去完了',
        ]);

        return back()->with('success', '撤去申請の処理を完了しました。');
    }
}