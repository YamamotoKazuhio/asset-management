<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SoftwareRdRequest;
use App\Models\Software;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class SoftwareRdRequestController extends Controller
{
    /**
     * 登録・滅却申請の一覧表示
     */
    public function index(): Response
    {
        // 登録申請一覧
        $registerRequests = SoftwareRdRequest::with(['user', 'software'])
            ->where('request_type', 'ソフトウェア登録申請')
            ->latest()
            ->get();

        // 滅却申請一覧
        $disposeRequests = SoftwareRdRequest::with(['user', 'software'])
            ->where('request_type', 'ソフトウェア滅却申請')
            ->latest()
            ->get();

        return Inertia::render('Admin/Softwares/Requests_RD/Index', [
            'registerRequests' => $registerRequests,
            'disposeRequests'  => $disposeRequests,
        ]);
    }

    /**
     * ステータスを「処理中」へ更新
     */
    public function updateToProcessing(SoftwareRdRequest $request): RedirectResponse
    {
        $request->update(['status' => 'processing']);
        return back();
    }

    /**
     * 詳細画面表示
     */
    public function detail($id): Response
    {
        $request = SoftwareRdRequest::with(['user', 'software'])->findOrFail($id);

        return Inertia::render('Admin/Softwares/Requests_RD/Detail', [
            'request' => $request
        ]);
    }

    /**
     * 登録申請の承認処理（実際に `softwares` テーブルにレコードを新規作成する）
     */
    public function approveRegister(SoftwareRdRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            // 管理番号を自動生成
            $managementNumber = 'SW-' . date('Ymd') . '-' . str_pad($request->id, 4, '0', STR_PAD_LEFT);

            // 1. ソフトウェア台帳（softwares）へ新規登録（すべての項目を網羅）
            $software = Software::create([
                'management_number'    => $managementNumber,
                'maker'                => $request->manufacturer,
                'product_name'         => $request->product_name,
                'version'              => $request->version ?? null,
                'serial_no'            => $request->serial_no ?? null,            // 追加
                'total_licenses'       => $request->license_count,
                'used_licenses'        => 0,
                'login_id'             => $request->login_id ?? null,             // 追加
                'password'             => $request->password ?? null,             // 追加
                'purchase_source'      => $request->purchase_source ?? null,      // 追加
                'warranty_expiry'      => $request->maintenance_deadline,
                'warranty_contact'     => $request->warranty_contact ?? null,     // 追加
                'employee_number'      => $request->employee_number,              // 社員番号
            ]);

            // 2. 申請データの紐付けとステータス更新
            $request->update([
                'software_id' => $software->id,
                'status'      => 'approved',
            ]);
        });

        return redirect()->route('admin.software-rd-requests.index')
            ->with('message', 'ソフトウェアの登録申請を承認し、台帳に登録しました。');
    }

    /**
     * 滅却申請の承認処理（対象ソフトウェアを削除またはステータス変更）
     */
    public function approveDispose(SoftwareRdRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            // 紐づくソフトウェアが存在する場合は削除（または滅却処理）
            if ($request->software_id) {
                Software::where('id', $request->software_id)->delete();
            }

            $request->update([
                'status' => 'returned',
            ]);
        });

        return redirect()->route('admin.software-rd-requests.index')
            ->with('message', 'ソフトウェアの滅却申請を承認しました。');
    }
    
    /**
     * レコード削除（却下など）
     */
    public function destroy(SoftwareRdRequest $request): RedirectResponse
    {
        $request->delete();
        return back();
    }
}