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
     * 該当の申請が「撤去・返却」に該当するかどうかを総合的に判定するヘルパーメソッド
     */
    private function isRemovalRequest($assignmentModel, $statusInput = null)
    {
        $data = $assignmentModel->applicant_info ?? [];
        
        $columnType = strtolower(trim($assignmentModel->request_type ?? $assignmentModel->type ?? ''));
        $jsonType = strtolower(trim($data['request_type'] ?? $data['type'] ?? ''));
        $columnCategory = strtolower(trim($assignmentModel->category ?? ''));
        $jsonCategory = strtolower(trim($data['category'] ?? ''));
        $statusRaw = strtolower(trim($statusInput ?? $assignmentModel->status ?? ''));

        // カラムとJSONの全情報を結合してキーワードが含まれているか判定する
        $combinedText = "{$columnType} {$jsonType} {$columnCategory} {$jsonCategory} {$statusRaw}";

        return str_contains($combinedText, '撤去') 
            || str_contains($combinedText, '返却')
            || str_contains($combinedText, 'return') 
            || str_contains($combinedText, 'remove')
            || in_array($statusRaw, ['return_pending', '撤去完了']);
    }

    /**
     * 割り当てられたハードウェアおよびネットワーク機器のリソース情報を反映する共通プライベートメソッド（新設・設置用）
     */
    private function applyAssignedResources($assignmentModel)
    {
        $user = $assignmentModel->user;
        $applicantInfo = $assignmentModel->applicant_info ?? [];

        $employeeNumber = $user?->employee_number 
            ?? $applicantInfo['employee_number'] 
            ?? '-';

        $userName = $user?->name 
            ?? $applicantInfo['user_name'] 
            ?? $applicantInfo['name'] 
            ?? '-';

        $department = $user?->department 
            ?? $applicantInfo['department'] 
            ?? '-';

        $location = $applicantInfo['location'] 
            ?? $assignmentModel->location 
            ?? '-';

        $hardwareId = $assignmentModel->hardware_id ?? $applicantInfo['hardware_id'] ?? null;
        $managementNumber = $applicantInfo['management_number'] 
            ?? $applicantInfo['managementNumber'] 
            ?? ($assignmentModel->hardware?->management_number ?? null);

        // ハードウェアの更新（DBファサードで確実に実行）
        $hardwareQuery = null;
        if ($hardwareId) {
            $hardwareQuery = DB::table('hardwares')->where('id', $hardwareId);
        } elseif ($managementNumber) {
            $hardwareQuery = DB::table('hardwares')->where('management_number', $managementNumber);
        }

        $productName = '-';
        if ($hardwareQuery) {
            $hwRecord = $hardwareQuery->first();
            if ($hwRecord) {
                $productName = $hwRecord->product_name ?? '-';
                $hardwareQuery->update([
                    'status'          => '運用中',
                    'user_id'         => $assignmentModel->user_id ?? null,
                    'applicant_name'  => $userName,
                    'employee_number' => $employeeNumber,
                    'department'      => $department,
                    'location'        => $location,
                    'updated_at'      => now(),
                ]);
            }
        }

        // ネットワーク機器（IPアドレス）の特定と更新
        $ipId = $assignmentModel->ip_id ?? $applicantInfo['ip_id'] ?? $applicantInfo['network_device_id'] ?? null;
        $targetMgmtNum = $managementNumber;

        $networkQuery = null;
        if ($ipId) {
            $networkQuery = DB::table('network_devices')->where('id', $ipId);
        } elseif ($targetMgmtNum) {
            $networkQuery = DB::table('network_devices')->where('management_number', $targetMgmtNum);
        }

        if ($networkQuery && $networkQuery->exists()) {
            $netRecord = $networkQuery->first();
            $networkQuery->update([
                'management_number' => $targetMgmtNum !== '-' ? $targetMgmtNum : ($netRecord->management_number ?? '-'),
                'product_name'      => $productName !== '-' ? $productName : ($netRecord->product_name ?? '-'),
                'applicant_name'    => $userName,
                'employee_number'   => $employeeNumber,
                'department'        => $department,
                'location'          => $location !== '-' ? $location : ($netRecord->location ?? '-'),
                'updated_at'        => now(),
            ]);
        }
    }

    /**
     * 割り当てられたハードウェアおよびネットワーク機器のリソース情報をリセットする共通プライベートメソッド（撤去・削除用）
     */
    private function resetAssignedResources($assignmentModel)
    {
        $applicantInfo = $assignmentModel->applicant_info ?? [];

        $hardwareId = $assignmentModel->hardware_id ?? $applicantInfo['hardware_id'] ?? null;
        $managementNumber = $applicantInfo['management_number'] 
            ?? $applicantInfo['managementNumber'] 
            ?? ($assignmentModel->hardware?->management_number ?? null);

        // ハードウェア側の情報をリセット
        $hardwareQuery = null;
        if ($hardwareId) {
            $hardwareQuery = DB::table('hardwares')->where('id', $hardwareId);
        } elseif ($managementNumber) {
            $hardwareQuery = DB::table('hardwares')->where('management_number', $managementNumber);
        }

        if ($hardwareQuery && $hardwareQuery->exists()) {
            $hardwareQuery->update([
                'status'          => '未設置',
                'user_id'         => null,
                'applicant_name'  => '-',
                'employee_number' => '-',
                'department'      => '-',
                'location'        => '-',
                'updated_at'      => now(),
            ]);
        }

        // ネットワーク機器（IPアドレス）側の情報をリセット
        $ipId = $assignmentModel->ip_id ?? $applicantInfo['ip_id'] ?? $applicantInfo['network_device_id'] ?? null;
        
        $networkQuery = null;
        if ($ipId) {
            $networkQuery = DB::table('network_devices')->where('id', $ipId);
        } elseif ($managementNumber) {
            $networkQuery = DB::table('network_devices')->where('management_number', $managementNumber);
        }

        if ($networkQuery && $networkQuery->exists()) {
            $networkQuery->update([
                'management_number' => '-',
                'product_name'      => '-',
                'applicant_name'    => '-',
                'employee_number'   => '-',
                'department'        => '-',
                'location'          => '-',
                'updated_at'        => now(),
            ]);
        }
    }

    /**
     * サーバー・ネットワーク機器用の配布・返却一覧画面を表示 ＆ IPアドレス・配布待ちハードウェア選択肢の提供
     */
    public function index(Request $request)
    {
        $assignments = HardwareAssignment::with(['hardware', 'user', 'networkDevice'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $category = $assignment->applicant_info['category'] ?? null;
                if (!in_array($category, ['server', 'network'])) {
                    return false;
                }

                $status = trim((string)$assignment->status);
                if (in_array($status, ['対応完了', '完了', '作業完了', 'completed', '撤去完了'])) {
                    return false;
                }

                return true;
            });
        
        $availableIps = NetworkDevice::all();
        $ipMap = $availableIps->keyBy('id');

        $waitingHardwares = Hardware::where('status', '未設置')
            ->where('management_number', 'LIKE', 'SV%')
            ->get();

        $formattedAssignments = $assignments->values()->map(function ($assignment) use ($ipMap, $availableIps) {
            $data = $assignment->applicant_info ?? [];
            
            $statusRaw = trim((string)$assignment->status);
            $isRemoval = $this->isRemovalRequest($assignment, $statusRaw);

            $displayType = $isRemoval ? '撤去申請' : '設置・申請';

            $statusLabel = match ($statusRaw) {
                'pending', '申請受領待ち' => '申請受領待ち',
                'processing', '対応中' => '対応中',
                'approval_pending', '承認待ち' => '承認待ち',
                'completed', '完了', '作業完了' => '完了',
                'return_pending', '返却申請中' => $isRemoval ? '撤去申請中' : '返却申請中',
                default => $statusRaw !== '' ? $statusRaw : '申請受領待ち',
            };

            if ($isRemoval && !in_array($statusRaw, ['completed', '完了', '作業完了', '撤去完了'])) {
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
                'is_removal' => $isRemoval,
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
        $assignment = HardwareAssignment::with(['hardware', 'user', 'networkDevice'])->findOrFail($id);
        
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

    public function processAssignment(Request $request, $id)
    {
        return $this->processServerNw($request, $id);
    }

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
            
            $assignment->update([
                'status' => $validated['status'] ?? '対応中',
                'ip_id' => $validated['ip_id'],
                'assigned_table' => $validated['target_table'] ?? 'network_devices',
                'hardware_id' => $validated['hardware_id'],
            ]);

            $this->applyAssignedResources($assignment);

            DB::commit();
            return redirect()->route('admin.distributions.server-nw.index')->with('message', 'IPアドレスおよびハードウェアの紐付けと処理が完了しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function editServerNw($id)
    {
        $assignment = HardwareAssignment::with(['hardware', 'user', 'networkDevice'])->findOrFail($id);
        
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
    
    public function completeServerNw(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with(['hardware', 'user', 'networkDevice'])->findOrFail($id);
            
            $assignment->update([
                'status' => '完了'
            ]);

            if ($this->isRemovalRequest($assignment)) {
                $this->resetAssignedResources($assignment);
            } else {
                $this->applyAssignedResources($assignment);
            }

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
            $assignment = HardwareAssignment::with(['hardware', 'networkDevice'])->findOrFail($id);
            $assignment->update(['status' => '対応完了']);

            if ($this->isRemovalRequest($assignment)) {
                $this->resetAssignedResources($assignment);
            } else {
                $this->applyAssignedResources($assignment);
            }

            DB::commit();
            return redirect()->back()->with('message', 'ステータスを対応完了に変更しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function updateStatus(Request $request, $assignment)
    {
        DB::beginTransaction();
        try {
            $assignmentModel = HardwareAssignment::with(['hardware', 'networkDevice'])->findOrFail($assignment);
            $newStatus = $request->input('status', '完了');
            $assignmentModel->update(['status' => $newStatus]);

            if (in_array($newStatus, ['完了', '対応完了', '作業完了', '撤去完了'])) {
                if ($this->isRemovalRequest($assignmentModel, $newStatus)) {
                    $this->resetAssignedResources($assignmentModel);
                } else {
                    $this->applyAssignedResources($assignmentModel);
                }
            }

            DB::commit();
            return redirect()->back()->with('message', 'ステータスを更新しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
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
            $assignmentModel = HardwareAssignment::with(['hardware', 'networkDevice'])->findOrFail($assignment);
            
            $this->resetAssignedResources($assignmentModel);

            $assignmentModel->delete();

            DB::commit();
            return redirect()->back()->with('message', '申請レコードを削除しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    /**
     * 撤去申請の「内容を削除して完了する」などの専用エンドポイント用
     */
    public function finalizeReturn($id)
    {
        DB::beginTransaction();
        try {
            $assignmentModel = HardwareAssignment::with(['hardware', 'networkDevice'])->findOrFail($id);
            
            $assignmentModel->update(['status' => '撤去完了']);
            
            // 撤去完了時はハードウェアとIPアドレスの割当情報を直接DBでクリア
            $this->resetAssignedResources($assignmentModel);

            DB::commit();
            return redirect()->back()->with('message', '撤去申請の対象機器情報を消去し、完了扱いにしました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    public function approveReturn(Request $request, $id) 
    { 
        return redirect()->back(); 
    }

    public function completeReturn(Request $request, $id) 
    { 
        return $this->finalizeReturn($id); 
    }
}