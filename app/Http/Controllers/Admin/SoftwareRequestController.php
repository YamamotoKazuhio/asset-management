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
            ->where(function($q) {
                $q->where('admin_is_hidden', false)->orWhereNull('admin_is_hidden');
            })
            ->latest()->get()
            ->map(function ($req) {
                // ライセンスに空きがない場合、ステータスを強制的に 'out_of_licenses' にする
                if ($req->status === 'pending' && $req->software && !$req->software->hasAvailableLicenses()) {
                    $req->status = 'out_of_licenses';
                }

                // ステータスの日本語ラベルを追加
                $req->status_label = match ($req->status) {
                    'pending'         => '申請中',
                    'processing'      => '対応中',
                    'completed'       => '完了',
                    'out_of_licenses' => 'ライセンス不足',
                    'rejected'        => '却下',
                    default           => $req->status,
                };

                return $req;
            });

        $returnRequests = SoftwareRequest::with(['user', 'software'])
            ->where('type', 'return')
            ->where(function($q) {
                $q->where('admin_is_hidden', false)->orWhereNull('admin_is_hidden');
            })
            ->latest()->get()
            ->map(function ($req) {
                // 返却申請側のステータス日本語ラベルを追加
                $req->status_label = match ($req->status) {
                    'pending'    => '返却申請中',
                    'processing' => '対応中',
                    'returned'   => '返却済み',
                    'completed'  => '完了',
                    'rejected'   => '却下',
                    default      => $req->status,
                };

                return $req;
            });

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

            // 3. レコードを削除せず、ステータスを完了に更新する
            $request->update(['status' => 'completed']);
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

            // 3. レコードを削除せず、ステータスを返却完了に更新する
            $request->update(['status' => 'returned']);
        });

        return redirect()->route('admin.software-requests.index')
            ->with('message', '返却を承認し、ライセンスを解放しました。');
    }
    
    /**
     * 確認済みとして管理者側一覧から非表示にする（レコードは削除しない）
     */
    public function hide(SoftwareRequest $request): RedirectResponse
    {
        $request->update(['admin_is_hidden' => true]);
        return back()->with('message', '確認済みにし、管理者画面の一覧から非表示にしました。');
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