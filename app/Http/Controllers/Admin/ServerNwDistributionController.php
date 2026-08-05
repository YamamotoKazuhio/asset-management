<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NetworkDevice;
use App\Models\HardwareAssignment;
use App\Models\Hardware;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class ServerNwDistributionController extends Controller
{
    /**
     * 割り当てられたハードウェアおよびネットワーク機器のリソース情報をリセットする共通プライベートメソッド
     */
    private function resetAssignedResources($assignmentModel)
    {
        $hardware = $assignmentModel->hardware ?? ($assignmentModel->hardware_id ? Hardware::find($assignmentModel->hardware_id) : null);
        $managementNumber = $hardware?->management_number ?? ($assignmentModel->applicant_info['management_number'] ?? null);

        if ($hardware) {
            $hardware->update([
                'status'          => '未設置',
                'applicant_name'  => '-',
                'employee_number' => '-',
                'department'      => '-',
                'location'        => '-',
            ]);
        }

        $networkDevice = null;
        if ($assignmentModel->ip_id) {
            $networkDevice = NetworkDevice::find($assignmentModel->ip_id);
        } elseif ($managementNumber) {
            $networkDevice = NetworkDevice::where('management_number', $managementNumber)->first();
        }

        if ($networkDevice) {
            $networkDevice->update([
                'management_number' => '-',
                'product_name'      => '-',
                'applicant_name'    => '-',
                'employee_number'   => '-',
                'department'        => '-',
                'location'          => '-',
            ]);
        }
    }

    /**
     * サーバー・ネットワーク機器用の配布・返却一覧画面を表示 ＆ IPアドレス・配布待ちハードウェア選択肢の提供
     */
    public function index(Request $request)
    {
        $assignments = HardwareAssignment::with(['hardware', 'user'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $category = $assignment->applicant_info['category'] ?? null;
                // カテゴリの判定
                if (!in_array($category, ['server', 'network'])) {
                    return false;
                }

                // ステータスが「対応完了」や「完了」のものは一覧に表示しないように除外する
                $status = trim((string)$assignment->status);
                if (in_array($status, ['対応完了', '完了', '作業完了', 'completed'])) {
                    return false;
                }

                return true;
            });
        
        $availableIps = NetworkDevice::all();
        $ipMap = $availableIps->keyBy('id');

        // ステータスが「未設置」かつ管理番号の先頭が「SV」のサーバー機器のみを取得
        $waitingHardwares = Hardware::where('status', '未設置')
            ->where('management_number', 'LIKE', 'SV%')
            ->get();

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
            'serverNws' => $formattedAssignments,
            'availableIps' => $availableIps,
            'availableHardwares' => $waitingHardwares,
        ]);
    }

    /**
     * 「OK」をクリックしたときに、AssignForm.jsx を表示するメソッド
     */
    public function showAssignForm($id)
    {
        $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
        
        $availableIps = NetworkDevice::where('category', 'server')
            ->orWhere('category', 'LIKE', '%server%')
            ->get();

        if ($availableIps->isEmpty()) {
            $availableIps = NetworkDevice::all();
        }

        $waitingServers = Hardware::where('status', '未設置')
            ->where('management_number', 'LIKE', 'SV%')
            ->get();
        
        $users = User::all();

        $networkDevice = null;
        if ($assignment->ip_id) {
            $networkDevice = NetworkDevice::find($assignment->ip_id);
        }

        $assignmentArray = $assignment->toArray();
        $assignmentArray['ip_address'] = $networkDevice?->ip_address ?? null;
        $assignmentArray['network_device'] = $networkDevice;

        return Inertia::render('Admin/Hardwares/Distributions/Server-NW/AssignForm', [
            'requestData' => $assignmentArray,
            'availableServers' => $waitingServers,
            'availableIps' => $availableIps,
            'users' => $users,
        ]);
    }

    /**
     * サーバー・ネットワーク機器の配布・返却処理 ＆ IPアドレス・ハードウェア紐付け処理
     */
    public function processAssignment(Request $request, $id)
    {
        return $this->processServerNw($request, $id);
    }

    /**
     * サーバー・ネットワーク機器の配布・返却処理 ＆ IPアドレス・ハードウェア紐付け処理
     */
    public function processServerNw(Request $request, $id)
    {
        $validated = $request->validate([
            'ip_id' => 'required|exists:network_devices,id',
            'status' => 'nullable|string',
            'target_table' => 'nullable|string',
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

            $assignment->update([
                'status' => $validated['status'] ?? '対応中',
                'ip_id' => $validated['ip_id'],
                'assigned_table' => $validated['target_table'] ?? 'network_devices',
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
            return redirect()->route('admin.distributions.server-nw.index')->with('message', 'IPアドレスおよびハードウェアの紐付けと処理が完了しました。');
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
        $waitingHardwares = Hardware::where('status', '未設置')
            ->where('management_number', 'LIKE', 'SV%')
            ->get();
        $users = User::all();

        return Inertia::render('Admin/Hardwares/Distributions/Server-NW/Edit', [
            'assignment' => $assignment,
            'availableIps' => $availableIps,
            'availableHardwares' => $waitingHardwares,
            'users' => $users,
        ]);
    }

    /**
     * サーバー・ネットワーク機器の申請内容を更新
     */
    public function updateServerNw(Request $request, $id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        
        $applicantInfo = $assignment->applicant_info ?? [];
        
        $applicantInfo['department'] = $request->input('department');
        $applicantInfo['location'] = $request->input('location');
        $applicantInfo['request_type'] = $request->input('request_type');
        $applicantInfo['category'] = $request->input('category');

        $assignment->update([
            'user_id' => $request->input('user_id'),
            'location' => $request->input('location'),
            'request_type' => $request->input('request_type'),
            'applicant_info' => $applicantInfo,
        ]);

        return redirect()->route('admin.distributions.server-nw.index')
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

            $this->resetAssignedResources($assignment);

            DB::commit();
            return redirect()->back()->with('message', 'サーバー設置申請を完了し、ステータスを更新しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function process(Request $request, $id)
    {
        return $this->showAssignForm($id);
    }

    public function prepare(Request $request, $id)
    {
        return $this->showAssignForm($id);
    }

    public function complete(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with(['hardware'])->findOrFail($id);
            $assignment->update(['status' => '対応完了']);

            $this->resetAssignedResources($assignment);

            DB::commit();
            return redirect()->back()->with('message', 'ステータスを対応完了に変更しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function updateStatus(Request $request, $assignment)
    {
        $assignmentModel = HardwareAssignment::with(['hardware'])->findOrFail($assignment);
        $newStatus = $request->input('status', '完了');
        $assignmentModel->update(['status' => $newStatus]);

        if (in_array($newStatus, ['完了', '対応完了', '作業完了'])) {
            $this->resetAssignedResources($assignmentModel);
        }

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

        return redirect()->route('admin.distributions.server-nw.index')
            ->with('message', '更新しました。');
    }

    public function destroy($assignment)
    {
        DB::beginTransaction();
        try {
            $assignmentModel = HardwareAssignment::with(['hardware'])->findOrFail($assignment);
            
            $this->resetAssignedResources($assignmentModel);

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