<?php
/**
 * 配布・撤去を担当するコントローラー
 * クラス名案: HardwareDistributionController （既存をそのまま流用・縮小）
 * 担当範囲:
 *  トップ画面、PC・スマホ一覧、サーバー・NW一覧画面の表示
 *  配布処理（processServerNw, prepare, complete など）
 *  撤去・返却に関する処理
 */
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NetworkDevice;
use App\Models\HardwareAssignment;
use App\Models\ServerRdRequest; // ← 追加：ServerRdRequest モデルを使用
use App\Models\Hardware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class HardwareDistributionController extends Controller
{
    /**
     * ハードウェア配布・返却管理のトップページを表示
     */
    public function top()
    {
        return Inertia::render('Admin/Hardwares/Distributions/top/Top');
    }

    /**
     * PC・スマートデバイス用の配布・返却一覧画面を表示
     */
    public function pcSmartdeviceIndex(Request $request)
    {
        return Inertia::render('Admin/Hardwares/Distributions/PC-smartdevice/Index', [
            'distributions' => [],
        ]);
    }

    /**
     * サーバー・ネットワーク機器用の配布・返却一覧画面を表示 ＆ IPアドレス・配布待ちハードウェア選択肢の提供
     */
    public function serverNwIndex(Request $request)
    {
        $assignments = HardwareAssignment::with(['hardware', 'user'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $category = $assignment->applicant_info['category'] ?? null;
                return in_array($category, ['server', 'network']);
            });
        
        $availableIps = NetworkDevice::all();
        $ipMap = $availableIps->keyBy('id');

        // ステータスが「未設置」のハードウェアのみを取得
        $waitingHardwares = Hardware::where('status', '未設置')->get();

        $formattedAssignments = $assignments->values()->map(function ($assignment) use ($ipMap, $availableIps) {
            $data = $assignment->applicant_info ?? [];
            
            $rawType = $data['request_type'] ?? $data['type'] ?? $assignment->type ?? '';
            $rawCategory = $data['category'] ?? $assignment->category ?? '';
            $statusRaw = trim((string)$assignment->status);
            
            $isOriginalRemoval = str_contains($rawType, '撤去') 
                    || str_contains($rawType, '返却')
                    || str_contains($rawCategory, '撤去') 
                    || str_contains($rawCategory, '返却');

            $isRemoval = $isOriginalRemoval
                    || str_contains($statusRaw, '撤去') 
                    || str_contains($statusRaw, '返却')
                    || str_contains($statusRaw, '撤去完了')
                    || str_contains(strtolower($statusRaw), 'return')
                    || str_contains(strtolower($statusRaw), 'remove')
                    || in_array($statusRaw, ['return_pending', '撤去完了']);

            $displayType = $isRemoval ? '撤去申請' : '設置・申請';

            $isReturnStatus = $isRemoval || $isOriginalRemoval || str_contains(strtolower($statusRaw), 'return') || str_contains($statusRaw, '返却');
            
            // ステータスラベルの判定
            $statusLabel = match ($statusRaw) {
                'pending', '申請受領待ち' => '申請受領待ち',
                'processing', '対応中' => '対応中',
                'approval_pending', '承認待ち' => '承認待ち',
                'completed', '完了', '作業完了' => '完了',
                'return_pending', '返却申請中' => $isReturnStatus ? '撤去申請中' : '返却申請中',
                default => $statusRaw !== '' ? $statusRaw : '申請受領待ち',
            };

            if ($isReturnStatus && !in_array($statusRaw, ['completed', '完了', '作業完了', '撤去完了'])) {
                $statusLabel = '撤去申請中';
            }

            $networkDevice = null;
            if ($assignment->ip_id) {
                $networkDevice = $ipMap[$assignment->ip_id] ?? null;
            } elseif ($assignment->hardware?->management_number) {
                $networkDevice = $availableIps->firstWhere('management_number', $assignment->hardware->management_number);
            } elseif (isset($data['management_number'])) {
                $networkDevice = $availableIps->firstWhere('management_number', $data['management_number']);
            }

            return [
                'id' => $assignment->id,
                'type' => $displayType,
                'is_removal' => $isReturnStatus,
                'employee_number' => $assignment->user?->employee_number ?? '-',
                'category' => $data['category'] ?? '-',
                'management_number' => $data['management_number'] ?? $assignment->hardware?->management_number ?? '-',
                'location' => $data['location'] ?? '-',
                'user' => $assignment->user,
                'hardware' => $assignment->hardware,
                'hardware_id' => $assignment->hardware_id ?? null,
                'server_name' => $data['server_name'] ?? 'サーバー機器',
                'status' => $assignment->status,
                'status_label' => $statusLabel,
                'ip_id' => $assignment->ip_id ?? $networkDevice?->id,
                'ip_address' => $networkDevice?->ip_address ?? null,
                'assigned_table' => $assignment->assigned_table,
            ];
        });

        return Inertia::render('Admin/Hardwares/Distributions/Server-NW/Index', [
            'distributions' => [
                'data' => $formattedAssignments
            ],
            'availableIps' => $availableIps,
            'availableHardwares' => $waitingHardwares,
        ]);
    }

    /**
     * ServerNwIndex.jsx を表示する専用のメソッド（/admin/distributions/server-nw/detail-index）
     * 【修正】server_rd_requests テーブル（ServerRdRequestモデル）を参照するように変更
     */
    public function serverNwDetailIndex(Request $request)
    {
        $rdRequests = ServerRdRequest::with(['hardware', 'user'])
            ->latest()
            ->get();
        
        $availableIps = NetworkDevice::all();
        $ipMap = $availableIps->keyBy('id');
        $waitingHardwares = Hardware::where('status', '未設置')->get();

        $formattedAssignments = $rdRequests->values()->map(function ($rdRequest) use ($ipMap, $availableIps) {
            $hardware = $rdRequest->hardware;
            
            // server_rd_requests のカラム構造から直接、またはJSON等があればそこから取得
            $statusRaw = trim((string)($rdRequest->status ?? ''));
            
            $displayType = $rdRequest->request_type ?? '新設・変更';
            $isReturnStatus = str_contains($displayType, '撤去') || str_contains($displayType, '返却') || str_contains($statusRaw, '返却');
            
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

            // ServerRdRequest の各カラムから確実に値を取得
            $makerVal = $rdRequest->manufacturer ?? $rdRequest->maker ?? $hardware?->manufacturer ?? '-';
            $productNameVal = $rdRequest->product_name ?? $hardware?->product_name ?? '-';
            $modelVal = $rdRequest->model ?? $hardware?->model ?? '-';
            $serialVal = $rdRequest->serial_no ?? $rdRequest->serial_number ?? $hardware?->serial_no ?? $hardware?->serial_number ?? '-';
            
            $rawMaint = $rdRequest->maintenance_deadline ?? $hardware?->maintenance_deadline ?? null;
            $maintVal = $rawMaint ? \Carbon\Carbon::parse($rawMaint)->format('Y-m-d') : '-';

            return [
                'id' => $rdRequest->id,
                'management_number' => $hardware?->management_number ?? $rdRequest->management_number ?? '未発番',
                'request_type' => $displayType,
                'urgency' => $rdRequest->urgency ?? '通常',
                'maker' => $makerVal, 
                'product_name' => $productNameVal, 
                'model' => $modelVal, 
                'serial_number' => $serialVal, 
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
                'applicant_info' => $rdRequest->toArray(), // 互換性のため配列化して渡す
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
     * サーバー・ネットワーク機器の配布・返却処理 ＆ IPアドレス・ハードウェア紐付け処理（対応中に移行）
     */
    public function processServerNw(Request $request, $id)
    {
        $validated = $request->validate([
            'ip_id' => 'required|exists:network_devices,id',
            'status' => 'nullable|string',          // 任意（未送信時はデフォルト設定を使用）
            'target_table' => 'nullable|string',    // 任意（未送信時はデフォルト設定を使用）
            'hardware_id' => 'required|exists:hardwares,id',
            'employee_number' => 'nullable|string',
            'applicant_name' => 'nullable|string',
            'department' => 'nullable|string',
            'location' => 'nullable|string',
        ]);

        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with('user')->findOrFail($id);
            $user = $assignment->user;
            $applicantInfo = $assignment->applicant_info ?? [];
            
            $employeeNumber = $request->input('employee_number') 
                ?? $user?->employee_number 
                ?? $applicantInfo['employee_number'] 
                ?? '-';

            $userName = $request->input('applicant_name') 
                ?? $user?->name 
                ?? $applicantInfo['user_name'] 
                ?? $applicantInfo['name'] 
                ?? '-';

            $department = $request->input('department') 
                ?? $user?->department 
                ?? $applicantInfo['department'] 
                ?? '-';

            $location = $request->input('location') 
                ?? $applicantInfo['location'] 
                ?? $assignment->location 
                ?? '-';

            // バリデーション値がない（または未送信の）場合のデフォルト値をフォールバック
            $statusToSave = $validated['status'] ?? '対応中';
            $targetTableToSave = $validated['target_table'] ?? 'network_devices';

            $assignment->update([
                'status' => $statusToSave,
                'ip_id' => $validated['ip_id'],
                'assigned_table' => $targetTableToSave,
                'hardware_id' => $validated['hardware_id'],
            ]);

            $hardware = Hardware::find($validated['hardware_id']);

            $networkDevice = NetworkDevice::findOrFail($validated['ip_id']);
            $networkDevice->update([
                'management_number' => $hardware?->management_number ?? '-',
                'product_name'      => $hardware?->product_name ?? '-',
                'applicant_name'    => $userName,
                'employee_number'   => $employeeNumber,
                'department'        => $department,
                'location'          => $location !== '-' ? $location : ($networkDevice->location ?? '-'),
            ]);

            if (!empty($validated['hardware_id'])) {
                Hardware::where('id', $validated['hardware_id'])->update([
                    'status'          => '運用中',
                    'user_id'         => $assignment->user_id ?? null,
                    'applicant_name'  => $userName,
                    'employee_number' => $employeeNumber,
                    'department'      => $department,
                    'location'        => $location,
                ]);
            }

            DB::commit();
            return redirect()->back()->with('message', 'IPアドレスおよびハードウェアの紐付けと処理が完了しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    /**
     * サーバー・ネットワーク機器の申請専用編集画面を表示
     */
    public function editServerNw($id)
    {
        $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
        
        $availableIps = NetworkDevice::all();
        $waitingHardwares = Hardware::where('status', '未設置')->get();

        return Inertia::render('Admin/Hardwares/Distributions/Server-NW/Edit', [
            'assignment' => $assignment,
            'availableIps' => $availableIps,
            'availableHardwares' => $waitingHardwares,
        ]);
    }

    /**
     * サーバー・ネットワーク機器の申請内容を更新
     */
    public function updateServerNw(Request $request, $id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        
        return redirect()->route('admin.distributions.server-nw.detail-index')
            ->with('message', '申請内容を更新しました。');
    }
    
    /**
     * サーバー新設の「承認待ち」から「完了」へ移行し、データ追加を行う処理
     */
    public function completeServerNw(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
            
            $assignment->update([
                'status' => '完了'
            ]);

            $hardware = $assignment->hardware ?? ($assignment->hardware_id ? Hardware::find($assignment->hardware_id) : null);
            if ($hardware) {
                $hardware->update([
                    'status' => '未設置',
                ]);
            }

            DB::commit();
            return redirect()->back()->with('message', 'サーバー設置申請を完了し、ステータスを更新しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function prepare(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with('user')->findOrFail($id);
            $applicantInfo = $assignment->applicant_info ?? [];

            // ステータスを「対応中」に更新
            $assignment->update(['status' => '対応中']);

            // すでに紐づくハードウェアがなければ、申請内容を基にSV00010形式で自動採番し新規登録
            if (!$assignment->hardware_id) {
                $latestHardware = Hardware::where('management_number', 'like', 'SV%')
                    ->orderBy('id', 'desc')
                    ->first();

                $nextNumber = 1;
                if ($latestHardware) {
                    $numericPart = (int) str_replace('SV', '', $latestHardware->management_number);
                    $nextNumber = $numericPart + 1;
                }
                $newManagementNumber = 'SV' . sprintf('%05d', $nextNumber);

                $newHardware = Hardware::create([
                    'management_number'    => $newManagementNumber,
                    'category'             => $applicantInfo['category'] ?? 'server',
                    'manufacturer'         => $applicantInfo['manufacturer'] ?? $applicantInfo['maker'] ?? 'サンプルメーカー',
                    'product_name'         => $applicantInfo['product_name'] ?? 'サンプル製品名',
                    'model'                => $applicantInfo['model'] ?? 'MODEL',
                    'status'               => '未設置',
                    'serial_no'            => $applicantInfo['serial_no'] ?? $applicantInfo['serial_number'] ?? 'SN-' . substr(uniqid(), 0, 10),
                    'purchase_source'      => $applicantInfo['purchase_source'] ?? '購入元テスト',
                    'maintenance_deadline' => $applicantInfo['maintenance_deadline'] ?? null,
                    'user_id'              => null,
                    'applicant_name'       => '-',
                    'employee_number'      => '-',
                    'department'           => '-',
                    'location'             => '-',
                ]);

                $assignment->update(['hardware_id' => $newHardware->id]);
            }

            DB::commit();
            return redirect()->back()->with('message', 'ステータスを「対応中」に変更し、資産台帳にレコードを作成しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function complete(Request $request, $id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        $assignment->update(['status' => '対応完了']);

        if ($assignment->hardware_id) {
            $hardware = Hardware::find($assignment->hardware_id);
            if ($hardware) {
                $hardware->update(['status' => '未設置']);
            }
        }

        if ($assignment->ip_id) {
            $networkDevice = NetworkDevice::find($assignment->ip_id);
            if ($networkDevice) {
                $networkDevice->update([
                    'applicant_name' => $assignment->user?->name,
                ]);
            }
        }

        return redirect()->back()->with('message', 'ステータスを「対応完了」に変更しました。');
    }

    public function updateStatus(Request $request, $assignment)
    {
        $assignmentModel = HardwareAssignment::findOrFail($assignment);
        $newStatus = $request->input('status', '完了');
        $assignmentModel->update(['status' => $newStatus]);

        return redirect()->back()->with('message', 'ステータスを更新しました。');
    }

    public function update(Request $request, $assignment)
    {
        $assignmentModel = HardwareAssignment::findOrFail($assignment);
        $data = [];
        if ($request->has('status')) {
            $data['status'] = $request->status;
        }
        if (!empty($data)) {
            $assignmentModel->update($data);
        }

        return redirect()->back()->with('message', '更新しました。');
    }

    public function destroy($assignment)
    {
        DB::beginTransaction();
        try {
            $assignmentModel = HardwareAssignment::findOrFail($assignment);
            
            if ($assignmentModel->hardware_id) {
                $hardware = Hardware::find($assignmentModel->hardware_id);
                if ($hardware && $hardware->status === '未設置') {
                    $hardware->delete();
                }
            }

            $assignmentModel->delete();

            DB::commit();
            return redirect()->back()->with('message', '申請レコードを削除しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '削除中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function approveReturn(Request $request, $id) { return redirect()->back(); }
    public function completeReturn(Request $request, $id) { return redirect()->back(); }
    public function finalizeReturn($id) { return redirect()->back(); }
}