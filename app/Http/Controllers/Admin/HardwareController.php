<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Hardware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\HardwaresExport;
use App\Imports\HardwaresImport;
use Illuminate\Support\Facades\DB;

class HardwareController extends Controller
{
    /**
     * 管理トップページ表示
     */
    public function top()
    {
        return Inertia::render('Admin/Hardwares/Top');
    }

    /**
     * ハードウェア一覧表示
     */
    public function index(Request $request)
    {
        $path = $request->path(); 
        $category = explode('/', $path)[2] ?? 'pc';

        $dirMap = [
            'pc'          => 'Pc',
            'smartdevice' => 'SmartDevice',
            'server'      => 'Server',
            'network'     => 'Network',
        ];

        $dir = $dirMap[$category] ?? Str::studly($category);

        $search = $request->input('search');
        $perPage = $request->input('per_page', 30);

        // ▼ user リレーションを確実に追加してクエリを構築
        $query = Hardware::query()
            ->where('category', $category)
            ->with(['user', 'currentAssignment.user']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('management_number', 'like', "%{$search}%")
                  ->orWhere('manufacturer', 'like', "%{$search}%")
                  ->orWhere('product_name', 'like', "%{$search}%")
                  ->orWhere('model', 'like', "%{$search}%")
                  ->orWhere('serial_no', 'like', "%{$search}%");
            });
        }

        $hardwares = $query->orderBy('management_number', 'asc')->paginate($perPage)->withQueryString();

        $titles = [
            'pc'          => 'PC一覧',
            'smartdevice' => 'スマートデバイス一覧',
            'server'      => 'サーバー一覧',
            'network'     => 'ネットワーク機器一覧',
        ];
        
        return Inertia::render("Admin/Hardwares/{$dir}/Index", [
            'hardwares' => $hardwares,
            'category'  => $category,
            'pageTitle' => $titles[$category] ?? 'ハードウェア一覧',
            'filters'   => $request->only(['search', 'per_page']),
        ]);
    }

    /**
     * 作成画面表示: Admin/Hardwares/{Category}/Create をレンダリング
     */
    public function create(Request $request)
    {
        // URLのパスからカテゴリーを特定 (例: admin/hardwares/pc/create なら pc)
        $segments = $request->segments();
        $category = $segments[2] ?? 'pc'; 

        $dirMap = [
            'pc'          => 'Pc',
            'smartdevice' => 'SmartDevice',
            'server'      => 'Server',
            'network'     => 'Network',
        ];

        $dir = $dirMap[$category] ?? Str::studly($category);

        return Inertia::render("Admin/Hardwares/{$dir}/Create", [
            'category' => $category
        ]);
    }

    /**
     * 新規登録処理
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'management_number' => 'required|unique:hardwares|max:255',
            'category'          => 'required|string|max:50',
            'manufacturer'      => 'required|string|max:255',
            'product_name'      => 'required|string|max:255',
            'model'             => 'nullable|string|max:255',
            'status'            => 'nullable|string|max:255',
            'serial_no'         => 'nullable|string|max:255',
            'purchase_source'   => 'nullable|string|max:255',
            'maintenance_deadline' => 'nullable|date',
            'warranty_contact'  => 'nullable|string|max:255',
        ]);

        // ▼ ハードウェア本体に初期の利用者情報を付与して作成
        $hardware = Hardware::create(array_merge($validated, [
            'applicant_name'  => '未割当',
            'department'      => '未割当',
            'location'        => '未割当',
            'employee_number' => '未登録',
        ]));

        \App\Models\HardwareAssignment::create([
            'hardware_id' => $hardware->id,
            'user_id'     => null,
            'request_type'=> 'initial',
            'status'      => 'approved',
            'location'    => '未割当',
            'applicant_info' => [
                'name'            => '未割当',
                'department'      => '未割当',
                'location'        => '未割当',
                'employee_number' => '未登録'
            ]
        ]);

        return Redirect::route("admin.hardwares.{$hardware->category}.index")
            ->with('success', 'ハードウェアを登録しました。');
    }

    /**
     * 編集画面表示
     */
    public function edit(Request $request, $hardwareId)
{
    $segments = $request->segments();
    $category = $segments[2] ?? 'pc'; 
    $dirMap = ['pc' => 'Pc', 'smartdevice' => 'SmartDevice', 'server' => 'Server', 'network' => 'Network'];
    $dir = $dirMap[$category] ?? Str::studly($category);

    // 1回だけ取得する
    $hardware = Hardware::with(['currentAssignment.user'])->findOrFail($hardwareId);

    // 割当情報を取得して連想配列に変換
    $applicantInfo = []; 
    if ($hardware->currentAssignment) {
        $info = $hardware->currentAssignment->applicant_info;
        // デコードしたものを $applicantInfo に入れる
        $applicantInfo = is_string($info) ? json_decode($info, true) : (array)$info;
    }

    return Inertia::render("Admin/Hardwares/{$dir}/Edit", [
        'hardware' => $hardware,
        'applicantInfo' => $applicantInfo,
        'category' => $category
    ]);
}

    /**
     * 更新処理
     */
    public function update(Request $request, Hardware $hardware)
    {

        // 1. バリデーション
        $validated = $request->validate([
            'management_number'    => 'required|max:255|unique:hardwares,management_number,' . $hardware->id,
            'category'             => 'required|string|max:50',
            'manufacturer'         => 'required|string|max:255',
            'product_name'         => 'required|string|max:255',
            'model'                => 'nullable|string|max:255',
            'status'               => 'nullable|string|max:255',
            'serial_no'            => 'nullable|string|max:255',
            'purchase_source'      => 'nullable|string|max:255',
            'maintenance_deadline' => 'nullable|date',
            'warranty_contact'     => 'nullable|string|max:255',
            'employee_number'      => 'nullable|string|max:255',
            'user_name'            => 'nullable|string|max:255',
            'department'           => 'nullable|string|max:255',
            'location'             => 'nullable|string|max:255',
        ]);

        // 2. トランザクションで処理を囲み、両方のテーブルを整合性を持って更新
        DB::transaction(function () use ($request, $hardware, $validated) {

        $user = \App\Models\User::where('employee_number', $validated['employee_number'])->first();
    
        // 1. ハードウェア本体の更新
        $hardware->update([
            'management_number'    => $validated['management_number'],
            'category'             => $validated['category'],
            'manufacturer'         => $validated['manufacturer'],
            'product_name'         => $validated['product_name'],
            'model'                => $validated['model'],
            'status'               => $validated['status'],
            'serial_no'            => $validated['serial_no'],
            'purchase_source'      => $validated['purchase_source'],
            'maintenance_deadline' => $validated['maintenance_deadline'],
            'warranty_contact'     => $validated['warranty_contact'],
            'employee_number'      => $validated['employee_number'],
            'applicant_name'       => $validated['user_name'],
            'department'           => $validated['department'],
            'location'             => $validated['location'],
            'user_id'              => $user ? $user->id : null,
        ]);

        // 2. 割当情報がある場合（配布済み等）の同期
        if ($hardware->currentAssignment) {
            // 申請テーブル側の user_id も更新する（これによりホーム画面への反映が確実になります）
            $hardware->currentAssignment->update([
                'user_id' => $user ? $user->id : null,
                'location' => $validated['location'] ?? '未割当'
            ]);

            // 既存の applicant_info を取得しマージ
            $currentInfo = is_string($hardware->currentAssignment->applicant_info) 
                ? json_decode($hardware->currentAssignment->applicant_info, true) 
                : (array)$hardware->currentAssignment->applicant_info;

            $updatedInfo = array_merge($currentInfo, [
                'name'            => $validated['user_name'] ?? '未割当',
                'department'      => $validated['department'] ?? '未割当',
                'location'        => $validated['location'] ?? '未割当',
                'employee_number' => $validated['employee_number'] ?? '未登録'
            ]);

            $hardware->currentAssignment->update([
                'applicant_info' => $updatedInfo
            ]);
        }
    });

        return Redirect::route("admin.hardwares.{$hardware->category}.index")
            ->with('success', '情報を更新しました。');
    }

    /**
     * 削除処理
     */
    public function destroy(Hardware $hardware)
    {
        $category = $hardware->category;

        \App\Models\HardwareAssignment::where('hardware_id', $hardware->id)->delete();

        $hardware->delete();

        return Redirect::route("admin.hardwares.{$category}.index")
            ->with('success', '削除しました。');
    }

    public function export() 
    {
        return Excel::download(new HardwaresExport, 'hardwares.csv');
    }

    public function import(Request $request) 
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt']);
        Excel::import(new HardwaresImport, $request->file('file'));
        return back()->with('success', 'インポート完了');
    }
}