<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Hardware;
use App\Models\ServerRdRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ServerRDRequestController extends Controller
{
    public function serverMenu()
    {
        return inertia('User/Requests_RD/Menu');
    }

    public function serverRdIndex()
    {
        // 専用テーブルからログインユーザーのデータを取得
        $assignments = ServerRdRequest::with(['hardware', 'user'])
            ->where('user_id', Auth::id())
            ->latest()
            ->get();

        $formattedAssignments = $assignments->map(function ($assignment) {
            $hardware = $assignment->hardware;

            // 保守期限を YYYY-MM-DD 形式に整形（日付が存在する場合のみ）
            $rawDeadline = $hardware->maintenance_deadline ?? ($assignment->maintenance_deadline ?? null);
            $formattedDeadline = $rawDeadline ? \Carbon\Carbon::parse($rawDeadline)->format('Y-m-d') : '-';

            // ステータスを日本語に変換
            $statusMap = [
                'pending'        => '承認待ち',
                'return_pending' => '返却承認待ち',
                'approved'       => '承認済み',
                'rejected'       => '却下',
                'returned'       => '返却済み',
            ];
            $japaneseStatus = $statusMap[$assignment->status] ?? $assignment->status;

            return [
                'id'                   => $assignment->id,
                'user'                 => $assignment->user,
                'request_type'         => $assignment->request_type, 
                'management_number'    => $hardware ? $hardware->management_number : '-',
                'manufacturer'         => $hardware->manufacturer ?? ($assignment->manufacturer ?? '-'),
                'product_name'         => $hardware->product_name ?? ($assignment->product_name ?? '-'),
                'model'                => $hardware->model ?? ($assignment->model ?? '-'),
                'serial_no'            => $hardware->serial_no ?? ($assignment->serial_no ?? '-'),
                'maintenance_deadline' => $formattedDeadline,
                'category'             => 'server',
                'status'               => $japaneseStatus, // ← 日本語化されたステータスを渡す
                'created_at'           => $assignment->created_at,
            ];
        });

        return inertia('User/Requests_RD/index', ['requests' => $formattedAssignments]);
    }

    public function serverRegisterCreate()
    {
        return inertia('User/Requests_RD/Create');
    }

    public function serverRegisterStore(Request $request)
    {
        $validated = $request->validate([
            'manufacturer'         => 'required|string|max:255',
            'product_name'         => 'required|string|max:255',
            'model'                => 'nullable|string|max:255',
            'serial_no'            => 'nullable|string|max:255',
            'maintenance_deadline' => 'nullable|date',
            'request_type'         => 'required|in:通常,緊急', 
        ]);

        // 専用テーブルへ保存
        ServerRdRequest::create([
            'user_id'              => Auth::id(),
            'status'               => 'pending', 
            'request_type'         => 'サーバー登録申請', 
            'manufacturer'         => $validated['manufacturer'],
            'product_name'         => $validated['product_name'],
            'model'                => $validated['model'] ?? null,
            'serial_no'            => $validated['serial_no'] ?? null,
            'maintenance_deadline' => $validated['maintenance_deadline'] ?? null,
        ]);

        return redirect()->route('requests.server_rd_list')->with('message', 'サーバーの登録申請を行いました。');
    }

    public function serverEdit($id)
    {
        $assignment = ServerRdRequest::where('user_id', Auth::id())->where('status', 'pending')->findOrFail($id);
        return inertia('User/Requests_RD/Edit', ['assignment' => $assignment, 'users' => User::all()]);
    }

    public function serverDisposeCreate()
    {
        $hardwares = Hardware::where('category', 'server')
            ->where('status', '未設定')
            ->get();

        return inertia('User/Requests_RD/DisposeCreate', [
            'hardwares' => $hardwares,
        ]);
    }

    public function serverDisposeStore(Request $request)
    {
        $validated = $request->validate([
            'hardware_id' => 'required|exists:hardwares,id',
            'reason'      => 'required|string|max:1000',
        ]);

        $hardware = Hardware::findOrFail($validated['hardware_id']);

        // 専用テーブルへ保存
        ServerRdRequest::create([
            'hardware_id' => $hardware->id,
            'user_id'     => Auth::id(),
            'status'      => 'return_pending', 
            'request_type'=> '滅却申請',
            'manufacturer'=> $hardware->manufacturer,
            'product_name'=> $hardware->product_name,
            'model'       => $hardware->model,
            'serial_no'   => $hardware->serial_no,
            'reason'      => $validated['reason'],
        ]);

        return redirect()->route('requests.server_rd_list')->with('message', 'サーバーの滅却申請を送信しました。');
    }

    public function destroy($id)
    {
        $assignment = ServerRdRequest::where('user_id', Auth::id())->findOrFail($id);

        DB::transaction(function () use ($assignment) {
            if ($assignment->hardware) {
                $assignment->hardware->update([
                    'status' => '配布待ち', 'user_id' => null, 'employee_number' => null,
                    'applicant_name' => null, 'department' => null, 'location' => null,
                ]);
            }
            $assignment->delete();
        });

        return redirect()->route('requests.server_rd_list')->with('message', '申請を取り消しました。');
    }
}