<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Software;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Redirect;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\SoftwaresExport;
use App\Imports\SoftwaresImport;

class SoftwareController extends Controller
{
    /**
     * 一覧表示
     */
    public function index()
    {
        return Inertia::render('Admin/Softwares/Index', [
            'softwares' => Software::all()
        ]);
    }

    /**
     * 作成画面表示
     */
    public function create()
    {
        return Inertia::render('Admin/Softwares/Create');
    }

    /**
     * 新規登録処理
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'management_number' => 'required|unique:softwares|max:255',
            'maker'             => 'required|string|max:255',
            'product_name'      => 'required|string|max:255',
            'version'           => 'nullable|string|max:100',
            'serial_no'         => 'nullable|string|max:255',
            'total_licenses'    => 'required|integer|min:0',
            'used_licenses'     => 'required|integer|min:0',
            'login_id'          => 'nullable|string|max:255',
            'password'          => 'nullable|string|max:255',
            'purchase_source'   => 'nullable|string|max:255',
            'warranty_expiry'   => 'nullable|date',
            'warranty_contact'  => 'nullable|string|max:255',
        ]);

        Software::create($validated);

        return Redirect::route('admin.softwares.index')->with('success', 'ソフトウェアを登録しました。');
    }

    /**
     * 編集画面表示
     */
    public function edit(Software $software)
    {
        return Inertia::render('Admin/Softwares/Edit', [
            'software' => $software
        ]);
    }

    /**
     * 更新処理
     */
    public function update(Request $request, Software $software)
    {
        $validated = $request->validate([
            'management_number' => 'required|max:255|unique:softwares,management_number,' . $software->id,
            'maker'             => 'required|string|max:255',
            'product_name'      => 'required|string|max:255',
            'version'           => 'nullable|string|max:100',
            'serial_no'         => 'nullable|string|max:255',
            'total_licenses'    => 'required|integer|min:0',
            'used_licenses'     => 'required|integer|min:0',
            'login_id'          => 'nullable|string|max:255',
            'password'          => 'nullable|string|max:255',
            'purchase_source'   => 'nullable|string|max:255',
            'warranty_expiry'   => 'nullable|date',
            'warranty_contact'  => 'nullable|string|max:255',
        ]);

        $software->update($validated);

        return Redirect::route('admin.softwares.index')->with('success', '情報を更新しました。');
    }

    /**
     * 削除処理
     */
    public function destroy(Software $software)
    {
        $software->delete();

        return Redirect::route('admin.softwares.index')->with('success', '削除しました。');
    }

    // エクスポート用
    public function export() 
    {
        return Excel::download(new SoftwaresExport, 'softwares.csv');
    }

    // インポート用
    public function import(Request $request) 
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt']);
        Excel::import(new SoftwaresImport, $request->file('file'));
        return back()->with('success', 'ソフトウェア情報をインポートしました');
    }

    // ユーザー一覧を取得するメゾット
    public function show($id)
    {
        $software = Software::with(['assignments.user'])->findOrFail($id);

        return Inertia::render('Admin/Softwares/Show', [
            'software' => $software,
        ]);
    }

    /**
     * ソフトウェアライセンス画面を表示
     */
    public function showLicense(Software $software)
    {
        // 紐づくアサイン情報（assignmentsやuserなど）も一緒にロードしておきます
        $software->load('assignments.user');

        return Inertia::render('Admin/Softwares/Show', [
            'software' => $software
        ]);
    }
}