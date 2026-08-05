<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Request as SoftwareRequest; // モデルに別名（エイリアス）を付与
use App\Models\Software;
use App\Models\SoftwareAssignment;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\RedirectResponse;

class SoftwareRequestController extends Controller
{
    /**
     * 一覧表示
     */
    public function index(): Response
    {
        $requests = SoftwareRequest::with(['user', 'software'])
            ->where('type', 'distribution')
            ->latest()->get()
            ->map(function ($req) {
                // ライセンスに空きがない場合、ステータスを強制的に 'out_of_licenses' にする
                if ($req->status === 'pending' && $req->software && !$req->software->hasAvailableLicenses()) {
                    $req->status = 'out_of_licenses';
                }
                return $req;
            });

        $returnRequests = SoftwareRequest::with(['user', 'software'])
            ->where('type', 'return')
            ->latest()->get();

        return Inertia::render('Admin/Softwares/Requests/Index', [
            'requests' => $requests,
            'returnRequests' => $returnRequests
        ]);
    }

    /**
     * ステータスを「対応中」へ更新
     */
    public function updateToProcessing(SoftwareRequest $request): RedirectResponse
    {
        $request->update(['status' => 'processing']);
        return back();
    }

    /**
     * 詳細画面表示
     */
    public function detail($id): Response
    {
        $request = SoftwareRequest::with(['user', 'software'])->findOrFail($id);

        return Inertia::render('Admin/Softwares/Requests/Detail', [
            'request' => $request
        ]);
    }

    /**
     * 承認・完了処理（ライセンス付与）
     */
    public function approve(SoftwareRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $software = Software::findOrFail($request->software_id);

            // 1. ライセンス使用数を増やす
            $software->increment('used_licenses');

            // 2. 付与履歴テーブルに追加
            $software->assignments()->create([
                'user_id'     => $request->user_id,
                'assigned_at' => now(),
            ]);

            // 3. 申請レコードを削除
            $request->delete();
        });

        return redirect()->route('admin.software-requests.index')
            ->with('message', 'ライセンスを付与し、申請を完了しました。');
    }

    /**
     * 返却承認処理
     */
    public function approveReturn(SoftwareRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $software = Software::findOrFail($request->software_id);

            // 1. 利用情報の削除（ソフトウェアの割り当てを解除）
            SoftwareAssignment::where('software_id', $software->id)
                ->where('user_id', $request->user_id)
                ->delete();

            // 2. ライセンス使用数を減らす
            if ($software->used_licenses > 0) {
                $software->decrement('used_licenses');
            }

            // 3. 申請レコードを削除
            $request->delete();
        });

        return redirect()->route('admin.software-requests.index')
            ->with('message', '返却を承認し、ライセンスを解放しました。');
    }
    
    /**
     * レコード削除
     */
    public function destroy(SoftwareRequest $request): RedirectResponse
    {
        $request->delete();
        return back();
    }
}