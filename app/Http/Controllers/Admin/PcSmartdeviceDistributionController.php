<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HardwareAssignment;
use App\Models\Hardware;
use App\Models\Software;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class PcSmartdeviceDistributionController extends Controller
{
    /**
     * PC・スマートデバイス用の配布・返却一覧画面を表示
     */
    public function index(Request $request)
    {
        // 1. 配布申請（返却系ステータス、および完了(completed/closed)のものを除外して一覧から隠す）
        $assignments = HardwareAssignment::with(['hardware', 'user'])
            ->whereNotIn('status', ['return_pending', 'return_waiting', 'returned', 'completed', 'closed'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                // applicant_info 配列、または直接のプロパティからカテゴリを取得
                $data = $assignment->applicant_info ?? [];
                $category = $data['category'] ?? $assignment->category ?? null;
                
                // server および network を厳密に除外
                return !in_array(strtolower(trim($category)), ['server', 'network']);
            });

        $formattedAssignments = $assignments->values()->map(function ($assignment) {
            $data = $assignment->applicant_info ?? [];
            return [
                'id' => $assignment->id,
                'request_type' => $assignment->type ?? $data['request_type'] ?? '配布申請',
                'status' => $assignment->status ?? 'pending',
                'user' => $assignment->user,
                'applicant_data' => [
                    'employee_number' => $assignment->user?->employee_number ?? $data['employee_number'] ?? '-',
                    'category' => $data['category'] ?? 'PC',
                ],
                'hardware' => $assignment->hardware,
            ];
        });

        // 2. 返却申請（返却系ステータスのもののみ）
        $returnRequestsRaw = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('status', ['return_pending', 'return_waiting', 'returned'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = $data['category'] ?? $assignment->category ?? null;
                
                return !in_array(strtolower(trim($category)), ['server', 'network']);
            });

        $formattedReturnRequests = $returnRequestsRaw->values()->map(function ($assignment) {
            $data = $assignment->applicant_info ?? [];
            return [
                'id' => $assignment->id,
                'status' => $assignment->status,
                'user' => $assignment->user,
                'hardware' => $assignment->hardware,
                'applicant_data' => [
                    'management_number' => $assignment->hardware?->management_number ?? $data['management_number'] ?? '-',
                    'product_name' => $assignment->hardware?->product_name ?? $data['product_name'] ?? '機器不明',
                    'location' => $assignment->hardware?->location ?? $data['location'] ?? '-',
                ],
            ];
        });

        return Inertia::render('Admin/Hardwares/Distributions/PC-smartdevice/Index', [
            'assignments' => $formattedAssignments,
            'returnRequests' => $formattedReturnRequests,
        ]);
    }

    /**
     * 配布申請の編集・対応画面を表示
     */
    public function edit(Request $request, $id)
    {
        $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
        
        // 未着手（pending）の場合は「対応中」にステータスを自動更新
        if ($assignment->status === 'pending') {
            $assignment->update(['status' => 'in_progress']);
        }

        // 申請情報からカテゴリ（pc または smartdevice）を取得
        $info = $assignment->applicant_info ?? [];
        $category = strtolower($info['category'] ?? $assignment->category ?? 'pc');

        // 申請のカテゴリが 'smartdevice' の場合は smartdevice、それ以外（pcなど）は pc の「配布待ち」を取得
        $hardwares = Hardware::where('category', $category)
            ->where('status', '配布待ち')
            ->get();

        return Inertia::render('Admin/Hardwares/Distributions/PC-smartdevice/Edit', [
            'assignment' => $assignment,
            'hardwares' => $hardwares,
            'applicant_info' => $info,
        ]);
    }

    /**
     * 完了処理（受け取り済み・配布完了）
     * PC・スマートデバイスの配布申請に対して、ハードウェア台帳への情報書き込みと、Windows 11 Enterprise のライセンス自動割り当てを行う
     */
    public function complete(Request $request, $id)
    {
        $assignment = HardwareAssignment::with('user')->findOrFail($id);

        $hardwareId = $request->input('hardware_id') ?? $assignment->hardware_id;

        if ($hardwareId) {
            // 1. ハードウェア側に「利用者」「社員番号」「部署」「設置場所」やステータスを書き込む
            $hardware = Hardware::findOrFail($hardwareId);
            $hardware->update([
                'status' => '利用中',
                'user_id' => $assignment->user_id,
                'employee_number' => $assignment->user?->employee_number ?? $assignment->applicant_info['employee_number'] ?? null,
                'user' => $assignment->user?->name ?? $assignment->applicant_info['user_name'] ?? null,
                'department' => $assignment->user?->department ?? $assignment->applicant_info['department'] ?? null,
                'location' => $assignment->applicant_info['location'] ?? null,
            ]);

            // 2. 申請側のレコードにもハードウェアIDを紐づけて完了ステータスにする
            $assignment->update([
                'hardware_id' => $hardwareId,
                'status' => 'completed',
            ]);

            // ==========================================
            // 3. ID=11 (Windows 11 Enterprise) のライセンス自動割り当て
            // ==========================================
            $category = strtolower($assignment->applicant_info['category'] ?? $assignment->category ?? 'pc');
            
            // 配布された機器がPCの場合のみ処理を実行
            if ($category === 'pc' && $assignment->user_id) {
                $softwareId = 11; // Windows 11 Enterprise のID
                $software = Software::with('assignments')->find($softwareId);

                if ($software) {
                    // 既にこのユーザーにライセンスが割り当てられていないか確認
                    $alreadyAssigned = $software->assignments->contains('user_id', $assignment->user_id);

                    if (!$alreadyAssigned) {
                        // ライセンスの空き（総数 > 現在の割り当て数）があるかチェック
                        if ($software->assignments->count() < $software->total_licenses) {
                            
                            // ソフトウェアのアサインメントテーブルへ登録
                            \App\Models\SoftwareAssignment::create([
                                'software_id' => $software->id,
                                'user_id'     => $assignment->user_id,
                                'assigned_at' => now(),
                            ]);

                            // ソフトウェア側の使用済みライセンス数（used_licenses）を更新
                            $software->increment('used_licenses');
                        }
                    }
                }
            }
            // ==========================================
        }

        return redirect()->route('admin.distributions.pc-smartdevice.index')->with('message', '配布処理を完了し、機器台帳およびWindows 11ライセンスを割り当てました。');
    }

    /**
     * ステータス個別更新
     */
    public function updateStatus(Request $request, $assignmentId)
    {
        $assignment = HardwareAssignment::findOrFail($assignmentId);
        $newStatus = $request->input('status', 'in_progress');
        
        // ステータスが completed もしくは closed に更新される場合、必要に応じた紐付け処理を安全に行う
        if (in_array($newStatus, ['completed', 'closed'])) {
            $hardwareId = $assignment->hardware_id;
            if ($hardwareId) {
                $hardware = Hardware::find($hardwareId);
                if ($hardware && $hardware->status !== '利用中') {
                    $hardware->update([
                        'status' => '利用中',
                        'user_id' => $assignment->user_id,
                        'employee_number' => $assignment->user?->employee_number ?? $assignment->applicant_info['employee_number'] ?? null,
                        'user' => $assignment->user?->name ?? $assignment->applicant_info['user_name'] ?? null,
                        'department' => $assignment->user?->department ?? $assignment->applicant_info['department'] ?? null,
                        'location' => $assignment->applicant_info['location'] ?? null,
                    ]);
                }
            }
        }

        $assignment->update(['status' => $newStatus]);

        return redirect()->back()->with('message', 'ステータスを更新しました。');
    }

    /**
     * 申請内容の更新（編集画面から一時保存して一覧画面へ戻る処理）
     */
    public function update(Request $request, $assignmentId)
    {
        $assignment = HardwareAssignment::findOrFail($assignmentId);

        // 編集画面からの入力を反映して一時保存し、ステータスを「配布処理待ち (ready)」にする
        $assignment->update([
            'hardware_id' => $request->input('hardware_id'),
            'status' => 'ready', // 一時保存時は「配布処理待ち」に遷移
            'applicant_info' => array_merge($assignment->applicant_info ?? [], [
                'department' => $request->input('department'),
                'location' => $request->input('location'),
                'employee_number' => $request->input('employee_number'),
                'user_name' => $request->input('applicant_name'),
            ])
        ]);

        return redirect()->route('admin.distributions.pc-smartdevice.index')->with('message', '申請内容を一時保存しました（配布処理待ち）。');
    }

    /**
     * 削除（取り消し）
     */
    public function destroy($assignmentId)
    {
        $assignment = HardwareAssignment::findOrFail($assignmentId);
        $assignment->delete();

        return redirect()->back()->with('message', '申請を削除しました。');
    }

    /**
     * 返却承認
     */
    public function approveReturn(Request $request, $id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        $assignment->update(['status' => 'return_waiting']);

        return redirect()->back()->with('message', '返却申請を承認しました。');
    }

    /**
     * 返却完了
     */
    public function completeReturn(Request $request, $id)
    {
        $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);

        // 1. 申請レコードのステータスを「返却済み」に更新
        $assignment->update(['status' => 'returned']);

        // 2. 紐づくハードウェアを特定してステータスを「配布待ち」に戻し、利用者情報をクリアする
        $hardware = null;

        // A. hardware_id がリレーション等で取得できる場合
        if ($assignment->hardware_id) {
            $hardware = Hardware::find($assignment->hardware_id);
        }

        // B. hardware_id が無い場合、applicant_info 内の管理番号や製品名から探す
        if (!$hardware && !empty($assignment->applicant_info)) {
            $info = $assignment->applicant_info;
            $managementNumber = $info['management_number'] ?? $info['hardware_management_number'] ?? null;
            
            if ($managementNumber) {
                $hardware = Hardware::where('management_number', $managementNumber)->first();
            }
        }

        // C. それでも見つからない場合、ユーザーIDとカテゴリ等から「利用中」の機器を逆引きする
        if (!$hardware && $assignment->user_id) {
            $info = $assignment->applicant_info ?? [];
            $category = strtolower($info['category'] ?? 'smartdevice');
            
            $hardware = Hardware::where('user_id', $assignment->user_id)
                ->where('category', $category)
                ->where('status', '利用中')
                ->first();
        }

        // 3. 該当するハードウェアが見つかったら情報をクリア
        if ($hardware) {
            $hardware->update([
                'status' => '配布待ち',
                'user_id' => null,
                'employee_number' => null,
                'user' => null,
                'department' => null,
                'location' => null,
            ]);
        }

        // ==========================================
        // 4. 【追加】ID=11 (Windows 11 Enterprise) のライセンス返却処理
        // ==========================================
        if ($assignment->user_id) {
            $softwareId = 11; // Windows 11 Enterprise のID
            $software = Software::find($softwareId);

            if ($software) {
                // このユーザーに紐づいているソフトウェアのアサインメント情報を検索
                $softwareAssignment = \App\Models\SoftwareAssignment::where('software_id', $softwareId)
                    ->where('user_id', $assignment->user_id)
                    ->first();

                if ($softwareAssignment) {
                    // アサインメントレコードを削除（Show.jsx のスロットが空きに戻る）
                    $softwareAssignment->delete();

                    // 使用ライセンス数（used_licenses）を1つ減らす
                    if ($software->used_licenses > 0) {
                        $software->decrement('used_licenses');
                    }
                }
            }
        }
        // ==========================================

        return redirect()->back()->with('message', '返却を完了し、機器台帳およびWindows 11ライセンスを解放しました。');
    }

    /**
     * 返却確定（管理画面からの最終削除/完了処理）
     */
    public function finalizeReturn($id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        
        // ステータスを 'completed' にして管理画面の一覧から隠す
        $assignment->update([
            'status' => 'completed', 
        ]);

        return redirect()->back()->with('message', '返却処理を完了し、履歴に保存しました。');
    }
}