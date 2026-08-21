<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Hardware;
use App\Models\HardwareAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class HardwareRequestController extends Controller
{
    public function index()
    {
        $assignments = HardwareAssignment::with(['hardware', 'user'])
            ->where('user_id', Auth::id())
            ->whereNull('user_hidden_at') // ユーザーが非表示にしていないものだけ
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                
                // 配列またはオブジェクトのどちらでも安全に取得できるようにする
                $category = is_array($data) ? ($data['category'] ?? null) : ($data->category ?? null);
                $category = strtolower(trim((string)$category));
                
                $assignmentCategory = strtolower(trim((string)($assignment->category ?? '')));
                $reqType = strtolower(trim((string)($assignment->request_type ?? '')));

                // ネットワークやサーバー関連のカテゴリ・申請種別を完全に除外する
                $excludedCategories = ['server', 'network', 'firewall', 'router', 'switch', 'サーバー', 'ネットワーク'];
                
                if (in_array($category, $excludedCategories) || in_array($assignmentCategory, $excludedCategories)) {
                    return false;
                }

                // リクエスト種別名やJSONデータ内に network / server が含まれる場合も除外
                if (str_contains($reqType, 'network') || str_contains($reqType, 'server') || 
                    str_contains($reqType, 'ネットワーク') || str_contains($reqType, 'サーバー')) {
                    return false;
                }

                // applicant_info 全体を文字列化してチェック（予期せぬ混入を防ぐ）
                $jsonInfo = strtolower(json_encode($data));
                if (str_contains($jsonInfo, 'network') || str_contains($jsonInfo, 'server') ||
                    str_contains($jsonInfo, 'ネットワーク') || str_contains($jsonInfo, 'サーバー')) {
                    return false;
                }

                return true;
            });

        $formattedAssignments = $assignments->map(function ($assignment) {
            $data = $assignment->applicant_info ?? [];
            
            // ステータスが returned などの他、completed であっても元々 return 関連だった場合は返却申請とみなす
            $statusStr = strtolower((string)$assignment->status);
            $isReturn = in_array($assignment->status, ['return_pending', 'return_waiting', 'returned', '返却済み'])
                || str_contains($statusStr, 'return')
                || str_contains($statusStr, '返却')
                || !empty($data['is_return'])
                || str_contains(strtolower(json_encode($data)), 'return')
                || str_contains(strtolower(json_encode($data)), '返却');

            // 【追加・修正】返却申請の場合、ステータスが完了(completed)等であっても「受け取り済み」と表示させず「返却完了」にする
            $statusMap = [
                'pending'        => '申請中',
                'return_pending' => '返却申請中',
                'return_waiting' => '返却待ち',
                'returned'       => '返却済み',
                'completed'      => $isReturn ? '返却完了' : '完了',
                '受け取り済み'   => $isReturn ? '返却完了' : '受け取り済み',
            ];
            $statusLabel = $statusMap[$assignment->status] ?? $assignment->status;

            // applicant_info または直接のカラムから安全に値を取り出すフォールバック
            $category = is_array($data) ? ($data['category'] ?? '未分類') : ($data->category ?? '未分類');
            $department = is_array($data) ? ($data['department'] ?? '-') : ($data->department ?? '-');
            $employeeNumber = is_array($data) ? ($data['employee_number'] ?? '-') : ($data->employee_number ?? '-');
            $location = is_array($data) ? ($data['location'] ?? $assignment->location) : ($data->location ?? $assignment->location);

            return [
                'id'                => $assignment->id,
                'user'              => $assignment->user,
                'assignment_type'   => $isReturn ? 'return' : 'distribution',
                'request_type'      => $assignment->request_type ?? (is_array($data) ? ($data['request_type'] ?? '通常') : '通常'),
                'management_number' => ($assignment->hardware) ? $assignment->hardware->management_number : '-',
                'category'          => $category,
                'department'        => $department,
                'employee_number'   => $employeeNumber,
                'location'          => $location ?? '-',
                'status'            => $statusLabel,
                'created_at'        => $assignment->created_at,
            ];
        });

        return inertia('User/PC-SD_Requests/Index', ['assignments' => $formattedAssignments->values()]);
    }

    public function myList()
    {
        $userId = Auth::id();

        $myHardwares = Hardware::where('user_id', $userId)
            ->orWhereHas('currentAssignment', function ($q) use ($userId) {
                $q->where('user_id', $userId);
            })
            ->get();

        return inertia('User/Dashboard', [
            'myHardwares' => $myHardwares,
        ]);
    }
    
    public function create(Request $request)
    {
        $user = $request->user();
        return inertia('User/PC-SD_Requests/Create', [
            'users' => $user->is_admin ? User::all() : [],
            'isAdmin' => (bool)$user->is_admin,
        ]);
    }

    public function store(Request $request)
    {
        $currentUser = $request->user();

        $validated = $request->validate([
            'department'   => 'required|string',
            'location'     => 'required|string',
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:pc,smartdevice',
            'user_id'      => $currentUser->is_admin ? 'required|exists:users,id' : 'nullable',
        ]);

        // 管理者の場合は選択された user_id、一般ユーザーの場合はログイン自身の ID を設定
        $targetUserId = ($currentUser->is_admin && !empty($validated['user_id'])) 
            ? $validated['user_id'] 
            : $currentUser->id;

        $targetUser = User::findOrFail($targetUserId);

        HardwareAssignment::create([
            'user_id'          => $targetUserId,
            'status'           => 'pending',
            'request_type'     => $validated['request_type'],
            'location'         => $validated['location'],
            'applicant_info' => [
                'department'      => $validated['department'],
                'location'        => $validated['location'],
                'category'        => $validated['category'],
                'request_type'    => $validated['request_type'],
                'employee_number' => $targetUser->employee_number,
                'user_name'       => $targetUser->name,
            ],
        ]);

        return redirect()->route('requests.pc_sd_list')->with('message', '申請が完了しました。');
    }

    public function returnCreate(Request $request)
    {
        $user = $request->user();
        return inertia('User/PC-SD_Requests/ReturnCreate', [
            'users' => $user->is_admin ? User::all() : null,
            'isAdmin' => (bool)$user->is_admin,
            'myHardwares' => $user->is_admin ? [] : Hardware::where('user_id', $user->id)->get(),
            'allHardwares' => $user->is_admin ? Hardware::with('user')->get() : [],
        ]);
    }

    public function returnStore(Request $request)
    {
        $validated = $request->validate([
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:pc,smartdevice',
            'location'     => 'required|string',
            'department'   => 'required|string',
            'hardware_id'  => 'required|exists:hardwares,id',
        ]);

        HardwareAssignment::create([
            'hardware_id'    => $validated['hardware_id'],
            'user_id'        => Auth::id(),
            'status'         => 'return_pending',
            'request_type'   => $validated['request_type'],
            'location'       => $validated['location'],
            'applicant_info' => [
                'department'      => $validated['department'],
                'category'        => $validated['category'],
                'location'        => $validated['location'],
                'request_type'    => $validated['request_type'],
                'employee_number' => Auth::user()->employee_number,
                'is_return'       => true, 
            ],
        ]);

        return redirect()->route('requests.pc_sd_list')->with('message', '返却申請を送信しました。');
    }

    public function edit($id)
    {
        $assignment = HardwareAssignment::where('user_id', Auth::id())
            ->where('status', 'pending')
            ->findOrFail($id);
            
        return inertia('User/PC-SD_Requests/Edit', [
            'assignment' => $assignment, 
            'users' => User::all()
        ]);
    }

    public function update(Request $request, $id)
    {
        $currentUser = $request->user();

        $validated = $request->validate([
            'user_id'      => $currentUser->is_admin ? 'required|exists:users,id' : 'nullable',
            'department'   => 'required|string|max:255',
            'location'     => 'required|string|max:255',
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:pc,smartdevice',
        ]);

        // ログインユーザーが所有し、かつステータスが 'pending' のものだけを更新対象に制限
        $assignment = HardwareAssignment::where('user_id', Auth::id())
            ->where('status', 'pending')
            ->findOrFail($id);

        $targetUserId = ($currentUser->is_admin && !empty($validated['user_id'])) 
            ? $validated['user_id'] 
            : $assignment->user_id;

        $targetUser = User::findOrFail($targetUserId);

        $assignment->update([
            'user_id'        => $targetUserId,
            'request_type'   => $validated['request_type'],
            'location'       => $validated['location'],
            'applicant_info' => [
                'department'      => $validated['department'],
                'location'        => $validated['location'],
                'category'        => $validated['category'],
                'request_type'    => $validated['request_type'],
                'employee_number' => $targetUser->employee_number,
                'user_name'       => $targetUser->name,
            ],
        ]);

        return redirect()->route('requests.pc_sd_list')->with('message', '申請内容を更新しました。');
    }

    public function destroy($id)
    {
        $assignment = HardwareAssignment::where('user_id', Auth::id())->findOrFail($id);

        DB::transaction(function () use ($assignment) {
            if ($assignment->hardware) {
                $assignment->hardware->update([
                    'status' => '配布待ち', 'user_id' => null, 'employee_number' => null,
                    'applicant_name' => null, 'department' => null, 'location' => null,
                ]);
            }
            $assignment->delete();
        });

        return redirect()->route('requests.pc_sd_list')->with('message', '申請を取り消しました。');
    }

    public function hideRecord($id)
    {
        $assignment = HardwareAssignment::where('user_id', Auth::id())->findOrFail($id);
        
        // レコードは削除せず、非表示フラグを立てる（管理者側の履歴やDBデータは保持される）
        $assignment->update([
            'user_hidden_at' => now(),
        ]);

        return redirect()->route('requests.pc_sd_list')->with('message', '申請を受け取り済みとして非表示にしました。');
    }
}