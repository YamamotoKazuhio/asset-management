<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HardwareAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DistributionController extends Controller
{
    // App/Http/Controllers/Admin/DistributionController.php

public function index()
{
    $allAssignments = HardwareAssignment::with(['hardware', 'user'])->latest()->get();

    // フィルタ条件を調整
    // 配布申請: request_type が「通常」かつ、ステータスが返却系でないもの
    $assignments = $allAssignments->filter(function ($a) {
    // ここで 'returned' が除外されているか確認してください
    return $a->request_type === '通常' && 
           !str_starts_with($a->status, 'return_') && 
           $a->status !== 'returned'; // ← これを追加して明示的に除外する
        })->values();

    // 返却申請: ステータスが 'return_' で始まるもの
    $returnRequests = $allAssignments->filter(function ($a) {
        return str_starts_with($a->status, 'return_');
    })->values();

    // 整形処理
    $formatData = function ($item) {
    $info = is_string($item->applicant_info) ? json_decode($item->applicant_info, true) : $item->applicant_info;
    
    // category がない場合、紐付いている hardware から取得を試みる
    $category = $info['category'] ?? ($item->hardware->category ?? '未選択');

    $item->applicant_data = [
        'employee_number' => $item->user->employee_number ?? '未登録',
        'category'        => $category,
    ];
    return $item;
};

    $assignments->transform($formatData);
    $returnRequests->transform($formatData);

    return Inertia::render('Admin/Hardwares/Distributions/Index', [
        'assignments' => $assignments,
        'returnRequests' => $returnRequests,
    ]);
}

    // 返却承認 → 'return_waiting' (返却待ち)
    public function approveReturn($id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        $assignment->update(['status' => 'return_waiting']);
        return back()->with('message', '返却を承認しました。');
    }

    // 返却待ち → 'returned' (返却済み)
    public function completeReturn($id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        $assignment->update(['status' => 'returned']);
        return back()->with('message', '返却済みに変更しました。');
    }

    // 返却済み → レコード削除 ＆ 機器情報クリア
    public function finalizeReturn($id)
    {
        DB::transaction(function () use ($id) {
            $assignment = HardwareAssignment::findOrFail($id);
            $hardware = $assignment->hardware;

            if ($hardware) {
                // 機器のステータスを「配布待ち」に変更し、付随情報をクリア
                $hardware->update([
                    'status' => '配布待ち',
                    'user_id' => null,
                    'employee_number' => '-',
                    'applicant_name' => '-',
                    'department' => '-',
                    'location' => '-',
                ]);
            }
            
            // 申請レコードを削除
            $assignment->delete();
        });

        return back()->with('message', '返却処理を完了し、レコードを削除しました。');
    }

    // 必要に応じて既存の配布用アップデート処理
    public function updateStatus($id)
    {
        $assignment = HardwareAssignment::findOrFail($id);
        // ロジックに応じて処理を実装
        return back();
    }

    // 必要に応じて既存の削除処理
    public function destroy($id)
    {
        HardwareAssignment::findOrFail($id)->delete();
        return back();
    }
}