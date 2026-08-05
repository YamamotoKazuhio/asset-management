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
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                // 配列またはオブジェクトのどちらでも安全に取得できるようにする
                $category = is_array($data) ? ($data['category'] ?? null) : ($data->category ?? null);
                
                // サーバーやネットワーク以外（PC、スマートデバイス、または未分類）を表示対象にする
                return !in_array($category, ['server', 'network']);
            });

        $formattedAssignments = $assignments->map(function ($assignment) {
            $data = $assignment->applicant_info ?? [];
            $isReturn = in_array($assignment->status, ['return_pending', 'return_waiting', 'returned']);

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
                'status'            => $assignment->status,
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
    
    public function create()
    {
        return inertia('User/PC-SD_Requests/Create', ['users' => User::all()]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'department'   => 'required|string',
            'location'     => 'required|string',
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:pc,smartdevice',
        ]);

        HardwareAssignment::create([
            'user_id'          => Auth::id(),
            'status'           => 'pending',
            'request_type'     => $validated['request_type'],
            'location'         => $validated['location'],
            'applicant_info' => [
                'department'      => $validated['department'],
                'location'        => $validated['location'],
                'category'        => $validated['category'],
                'request_type'    => $validated['request_type'],
                'employee_number' => Auth::user()->employee_number,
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
            ],
        ]);

        return redirect()->route('requests.pc_sd_list')->with('message', '返却申請を送信しました。');
    }

    public function edit($id)
    {
        $assignment = HardwareAssignment::where('user_id', Auth::id())->where('status', 'pending')->findOrFail($id);
        return inertia('User/PC-SD_Requests/Edit', ['assignment' => $assignment, 'users' => User::all()]);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'user_id'      => 'required|exists:users,id',
            'department'   => 'required|string|max:255',
            'location'     => 'required|string|max:255',
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:pc,smartdevice',
        ]);

        $assignment = HardwareAssignment::findOrFail($id);

        $assignment->update([
            'user_id'        => $validated['user_id'],
            'request_type'   => $validated['request_type'],
            'location'       => $validated['location'],
            'applicant_info' => [
                'department'      => $validated['department'],
                'location'        => $validated['location'],
                'category'        => $validated['category'],
                'request_type'    => $validated['request_type'],
                'employee_number' => Auth::user()->employee_number,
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
}