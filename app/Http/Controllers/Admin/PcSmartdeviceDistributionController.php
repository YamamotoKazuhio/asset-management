<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HardwareAssignment;
use App\Models\Hardware;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PcSmartdeviceDistributionController extends Controller
{
    /**
     * PC・スマートデバイス用の配布・返却一覧画面を表示
     */
   public function index(Request $request)
    {
        // 1. 配布申請（返却系ステータス、および完了(completed)のものを除外して一覧から隠す）
        $assignments = HardwareAssignment::with(['hardware', 'user'])
            ->whereNotIn('status', ['return_pending', 'return_waiting', 'returned', 'completed'])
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
     * 配布申請の準備（編集）画面を表示
     */
    public function prepare(Request $request, $id)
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

        return Inertia::render('Admin/Hardwares/Distributions/PC-smartdevice/Prepare', [
            'assignment' => $assignment,
            'hardwares' => $hardwares,
            'applicant_info' => $info,
        ]);
    }

    /**
     * 完了処理（受け取り済み・配布完了）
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
        }

        return redirect()->back()->with('message', '配布処理を完了し、機器台帳を更新しました。');
    }

    /**
     * ステータス個別更新
     */
    public function updateStatus(Request $request, $assignmentId)
    {
        $assignment = HardwareAssignment::findOrFail($assignmentId);
        $newStatus = $request->input('status', 'in_progress');
        $assignment->update(['status' => $newStatus]);

        return redirect()->back()->with('message', 'ステータスを更新しました。');
    }

    /**
     * 申請内容の更新
     */
    public function update(Request $request, $assignmentId)
    {
        $assignment = HardwareAssignment::findOrFail($assignmentId);
        $assignment->update($request->all());

        return redirect()->back()->with('message', '申請内容を更新しました。');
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

        return redirect()->back()->with('message', '返却を完了し、機器台帳を更新しました。');
    }

    /**
     * 返却確定（レコード削除等）
     */
    public function finalizeReturn($id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        $assignment->delete();

        return redirect()->back()->with('message', '返却レコードを削除しました。');
    }
}