<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Hardware;
use App\Models\HardwareAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ServerIRRequestController extends Controller
{
    public function serverOperationMenu()
    {
        return inertia('User/Requests_IR/OperationMenu');
    }

    public function serverIndex()
    {
        $assignments = HardwareAssignment::with(['hardware', 'user', 'networkDevice'])
            ->where('user_id', Auth::id())
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $completedStatuses = ['completed', 'done', '対応完了', 'processed', 'finished', '完了'];
                if (in_array($assignment->status, $completedStatuses)) {
                    return false;
                }

                $data = $assignment->applicant_info ?? [];
                $requestType = $data['request_type'] ?? null;
                $isReturn = in_array($assignment->status, ['return_pending', 'return_waiting', 'returned']);

                $isIrRequestType = in_array($requestType, ['設置申請', '撤去申請']);

                return $isIrRequestType || $isReturn;
            });

        $formattedAssignments = $assignments->map(function ($assignment) {
            $data = $assignment->applicant_info ?? [];
            $isReturn = in_array($assignment->status, ['return_pending', 'return_waiting', 'returned']);

            $productName = '-';
            if ($assignment->hardware) {
                $productName = $assignment->hardware->product_name ?? $assignment->hardware->server_name ?? '-';
            }

            $managementNumber = '-';
            if ($assignment->hardware && $assignment->hardware->management_number) {
                $managementNumber = $assignment->hardware->management_number;
            }

            $ipAddress = $assignment->assigned_ip ?? '-';
            if ($ipAddress === '-' && $assignment->networkDevice) {
                $ipAddress = $assignment->networkDevice->ip_address ?? '-';
            }

            return [
                'id'                => $assignment->id,
                'user'              => $assignment->user,
                'assignment_type'   => $isReturn ? 'return' : 'distribution',
                'request_type'      => $isReturn ? '撤去申請' : ($data['request_type'] ?? '設置申請'), 
                'management_number' => $managementNumber, 
                'product_name'      => $productName,
                'category'          => $data['category'] ?? 'server', 
                'location'          => $assignment->location ?? ($data['location'] ?? '-'),
                'ip_address'        => $ipAddress,
                'urgency'           => $assignment->request_type ?? '通常', 
                'status'            => $assignment->status,
                'created_at'        => $assignment->created_at,
            ];
        });

        return inertia('User/Requests_IR/Index', ['assignments' => $formattedAssignments]);
    }

    public function serverCreate()
    {
        return inertia('User/Requests_IR/Create');
    }

    public function serverStore(Request $request)
    {
        $validated = $request->validate([
            'department'   => 'required|string',
            'location'     => 'required|string',
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:server,network',
        ]);

        HardwareAssignment::create([
            'user_id'        => Auth::id(),
            'status'         => 'pending',
            'request_type'   => $validated['request_type'],
            'location'       => $validated['location'],
            'applicant_info' => [
                'department'      => $validated['department'],
                'location'        => $validated['location'],
                'category'        => $validated['category'],
                'request_type'    => '設置申請',
                'employee_number' => Auth::user()->employee_number,
            ],
        ]);

        return redirect()->route('requests.server_list')->with('message', 'サーバー・NW機器の設置申請を送信しました。');
    }

    public function serverRemovalCreate(Request $request)
    {
        $user = $request->user();
        return inertia('User/Requests_IR/ReturnCreate', [
            'users'       => $user->is_admin ? User::all() : null,
            'isAdmin'     => (bool)$user->is_admin,
            'myHardwares' => $user->is_admin ? [] : Hardware::where('user_id', $user->id)->get(),
            'allHardwares' => $user->is_admin ? Hardware::with('user')->get() : [],
        ]);
    }

    public function serverReturnStore(Request $request)
    {
        $validated = $request->validate([
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:server,network',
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
                'request_type'    => '撤去申請',
                'location'        => $validated['location'],
                'employee_number' => Auth::user()->employee_number,
            ],
        ]);

        return redirect()->route('requests.server_list')->with('message', 'サーバー/NW機器の返却申請を送信しました。');
    }

    public function edit($id)
    {
        $assignment = HardwareAssignment::where('user_id', Auth::id())->where('status', 'pending')->findOrFail($id);
        return inertia('User/Requests_IR/Edit', ['assignment' => $assignment, 'users' => User::all()]);
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'user_id'      => 'required|exists:users,id',
            'department'   => 'required|string|max:255',
            'location'     => 'required|string|max:255',
            'request_type' => 'required|in:通常,緊急',
            'category'     => 'required|in:server,network',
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
                'request_type'    => '設置申請',
                'employee_number' => Auth::user()->employee_number,
            ],
        ]);

        return redirect()->route('requests.server_list')->with('message', '申請内容を更新しました。');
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

        return redirect()->route('requests.server_list')->with('message', '申請を取り消しました。');
    }
}