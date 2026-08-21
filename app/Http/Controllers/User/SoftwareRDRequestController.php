<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Software;
use App\Models\SoftwareRdRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class SoftwareRDRequestController extends Controller
{
    // 申請一覧画面
    public function index()
    {
        $user = Auth::user();
        
        // ログインユーザーのソフトウェア登録・滅却申請一覧を取得（非表示になっていないもののみ）
        $requests = SoftwareRdRequest::with(['software', 'user'])
            ->where('user_id', $user->id)
            ->where('is_hidden', false)
            ->latest()
            ->get();

        $formattedRequests = $requests->map(function ($item) {
            $software = $item->software;

            $statusMap = [
                'pending'           => '承認待ち',
                'return_pending'    => '返却承認待ち',
                'processing'        => '処理中',
                'approved'          => '承認済み',
                'completed'         => '完了',
                'rejected'          => '却下',
                'returned'          => '滅却済み',
                'dispose_completed' => '滅却完了',
            ];

            return [
                'id'                   => $item->id,
                'request_type'         => $item->request_type,
                'management_number'    => $software ? ($software->management_number ?? '-') : ($item->management_number ?? '-'),
                'manufacturer'         => $software ? ($software->manufacturer ?? '-') : ($item->manufacturer ?? '-'),
                'product_name'         => $software ? ($software->product_name ?? '-') : ($item->product_name ?? '-'),
                'license_key'          => $software ? ($software->license_key ?? '-') : ($item->license_key ?? '-'),
                'license_count'        => $software ? ($software->license_count ?? '-') : ($item->license_count ?? '-'),
                'maintenance_deadline' => $software ? ($software->maintenance_deadline ?? '-') : ($item->maintenance_deadline ?? '-'),
                'employee_number'      => $item->employee_number ?? Auth::user()->employee_number,
                'name'                 => $item->name ?? Auth::user()->name,
                'department'           => $item->department ?? Auth::user()->department,
                'status'               => $statusMap[$item->status] ?? $item->status,
                'raw_status'           => $item->status,
                'created_at'           => $item->created_at,
            ];
        });

        return inertia('User/Softwares/Requests_RD/Index', [
            'requests' => $formattedRequests
        ]);
    }

    // 登録申請フォーム表示
    public function createRegister()
    {
        $user = Auth::user();
        return inertia('User/Softwares/Requests_RD/RegisterCreate', [
            'user' => $user
        ]);
    }

    // 登録申請処理
    public function storeRegister(Request $request)
    {
        $validated = $request->validate([
            'manufacturer'         => 'required|string|max:255',
            'product_name'         => 'required|string|max:255',
            'version'              => 'nullable|string|max:255',
            'serial_no'            => 'nullable|string|max:255|unique:softwares,serial_no',
            'license_key'          => 'nullable|string|max:255',
            'license_count'        => 'nullable|integer',
            'login_id'             => 'nullable|string|max:255',
            'password'             => 'nullable|string|max:255',
            'purchase_source'      => 'nullable|string|max:255',
            'maintenance_deadline' => 'nullable|date',
            'warranty_contact'     => 'nullable|string|max:255',
            'employee_number'      => 'required|string|max:255',
            'name'                 => 'required|string|max:255',
            'request_type'         => 'required|in:通常,緊急',
        ], [
            'serial_no.unique' => 'このシリアルNoはすでに登録されているため、申請できません。',
        ]);

        SoftwareRdRequest::create([
            'user_id'              => Auth::id(),
            'status'               => 'pending',
            'request_type'         => 'ソフトウェア登録申請',
            'manufacturer'         => $validated['manufacturer'],
            'product_name'         => $validated['product_name'],
            'version'              => $validated['version'] ?? null,
            'serial_no'            => $validated['serial_no'] ?? null,
            'license_key'          => $validated['license_key'] ?? null,
            'license_count'        => $validated['license_count'] ?? null,
            'login_id'             => $validated['login_id'] ?? null,
            'password'             => $validated['password'] ?? null,
            'purchase_source'      => $validated['purchase_source'] ?? null,
            'maintenance_deadline' => $validated['maintenance_deadline'] ?? null,
            'warranty_contact'     => $validated['warranty_contact'] ?? null,
            'employee_number'      => $validated['employee_number'],
            'name'                 => $validated['name'],
        ]);

        return redirect()->route('requests.software_rd_list')->with('message', 'ソフトウェアの登録申請を行いました。');
    }

    // 滅却申請フォーム表示
    public function createDispose()
    {
        $user = Auth::user();

        // ログインユーザーの社員番号に一致するソフトウェアのみを取得
        $softwares = Software::where('employee_number', $user->employee_number)->get();

        return inertia('User/Softwares/Requests_RD/DisposeCreate', [
            'softwares' => $softwares,
            'user'      => $user
        ]);
    }

    // 滅却申請処理
    public function storeDispose(Request $request)
    {
        $validated = $request->validate([
            'software_id'     => 'required|exists:softwares,id',
            'employee_number' => 'required|string|max:255',
            'name'            => 'required|string|max:255',
            'request_type'    => 'required|in:通常,緊急',
        ]);

        $software = Software::findOrFail($validated['software_id']);

        SoftwareRdRequest::create([
            'software_id'          => $software->id,
            'user_id'              => Auth::id(),
            'status'               => 'return_pending',
            'request_type'         => 'ソフトウェア滅却申請',
            'manufacturer'         => $software->maker,
            'product_name'         => $software->product_name,
            'license_key'          => $software->license_key,
            'license_count'        => $software->license_count,
            'maintenance_deadline' => $software->warranty_expiry,
            'employee_number'      => $validated['employee_number'],
            'name'                 => $validated['name'],
        ]);

        return redirect()->route('requests.software_rd_list')->with('message', 'ソフトウェアの滅却申請を送信しました。');
    }

    // 申請の取り消し
    public function destroy($id)
    {
        $assignment = SoftwareRdRequest::where('user_id', Auth::id())->findOrFail($id);
        $assignment->delete();

        return redirect()->route('requests.software_rd_list')->with('message', '申請を取り消しました。');
    }

    // 「確認済み」をクリックした際にデータを削除せず非表示にする処理
    public function hideRequest($id)
    {
        $request = SoftwareRdRequest::where('user_id', auth()->id())->findOrFail($id);
        
        $request->is_hidden = true;
        $request->save();

        return redirect()->back()->with('success', '申請を非表示にしました。');
    }
}