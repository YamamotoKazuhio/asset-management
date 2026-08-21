<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Request as SoftwareRequest; // 申請モデル
use App\Models\Software;
use App\Models\SoftwareAssignment;
use Illuminate\Http\Request as HttpRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class UserSoftwareController extends Controller
{
    /**
     * ソフトウェア申請状況一覧
     * 管理者は全件、一般ユーザーは自分の分のみを表示
     */
    public function index()
    {
        // ユーザー側の非表示フラグが false または null のものを取得するように条件を修正
        $query = SoftwareRequest::with(['software', 'user'])
            ->where(function($q) {
                $q->where('user_is_hidden', false)->orWhereNull('user_is_hidden');
            })
            ->latest();

        // 管理者でない場合は自分の申請のみに絞り込む
        if (!Auth::user()->is_admin) {
            $query->where('user_id', Auth::id());
        }

        $softwareRequests = $query->get()->map(function ($req) {
            // ライセンス判定: 申請が受領待ち(pending)かつ対象ソフトウェアが存在する場合
            if ($req->status === 'pending' && $req->software) {
                // ライセンス残数 = 合計 - 使用済み
                $remaining = $req->software->total_licenses - $req->software->used_licenses;

                // 残数が0以下であれば却下フラグを立てる
                $req->is_out_of_stock = ($remaining <= 0);
            } else {
                $req->is_out_of_stock = false;
            }

            return $req;
        });

        return Inertia::render('User/Softwares/Requests/Index', [
            'softwareRequests' => $softwareRequests
        ]);
    }

    /**
     * 使用ソフトウェア・ライセンス一覧
     */
    public function list()
    {
        $mySoftwares = SoftwareAssignment::where('user_id', Auth::id())
            ->with('software')
            ->get();

        return Inertia::render('User/Softwares/MyList', [
            'mySoftwares' => $mySoftwares,
        ]);
    }

    /**
     * 新規申請フォーム表示
     */
    public function create()
    {
        // 1. すべてのソフトウェア（付与申請用）
        $allSoftwares = Software::all();

        // 2. 現在のユーザーが利用中のソフトウェアIDを取得
        $mySoftwareIds = SoftwareAssignment::where('user_id', Auth::id())
            ->pluck('software_id');

        // 3. 利用中のソフトウェアのみを取得（返却申請用）
        $mySoftwares = Software::whereIn('id', $mySoftwareIds)->get();

        return Inertia::render('User/Softwares/Requests/CreateSoftwareRequest', [
            'allSoftwares' => $allSoftwares,
            'mySoftwares'  => $mySoftwares
        ]);
    }

    /**
     * 申請の保存
     */
    public function store(HttpRequest $request)
    {
        $validated = $request->validate([
            'software_id' => 'required',
            'type' => 'required|in:distribution,return',
        ]);

        SoftwareRequest::create([
            'user_id' => Auth::id(),
            'software_id' => $validated['software_id'],
            'type' => $validated['type'],
            'status' => 'pending',
            'user_is_hidden' => false, // 初期値
        ]);

        // 共通ルートへリダイレクト
        return to_route('software-requests.index')->with('message', '申請を送信しました');
    }

    /**
     * 申請の取り消し・削除
     */
    public function destroy($id)
    {
        // 管理者なら全件から、一般なら自分のものから検索
        $query = SoftwareRequest::query();
        if (!Auth::user()->is_admin) {
            $query->where('user_id', Auth::id());
        }

        $request = $query->findOrFail($id);
        $request->delete();

        // 共通ルートへリダイレクト
        return to_route('software-requests.index')->with('message', '申請を取り消しました');
    }

    /**
     * 確認済み（非表示）処理
     */
    public function hide($id)
    {
        $query = SoftwareRequest::query();
        if (!Auth::user()->is_admin) {
            $query->where('user_id', Auth::id());
        }

        $request = $query->findOrFail($id);
        
        // ユーザー側の非表示フラグのみを更新する
        $request->update(['user_is_hidden' => true]);

        return to_route('software-requests.index')->with('message', '確認済みとして非表示にしました');
    }
}