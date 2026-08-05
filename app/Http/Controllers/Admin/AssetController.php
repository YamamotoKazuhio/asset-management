<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class AssetController extends Controller
{
   // 一覧表示 (Reactへデータを渡す)
   public function index()
    {
        return Inertia::render('Admin/Assets/Index', [
            'auth' => ['user' => Auth::user()],
            'assets' => Asset::all()
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Admin/Assets/Create', [
            'auth' => ['user' => Auth::user()] 
        ]);
    }

    //保存処理
    public function store(Request $request)
    {
        // 1. バリデーションを強化（登録に必要な項目をすべて含める）
        $validated = $request->validate([
            'management_number' => 'required|unique:assets,management_number|max:255',
            'category'          => 'required|string|max:100',
            'product_name'      => 'required|string|max:255',
            'maker'             => 'nullable|string|max:100', // 任意項目
            'status'            => 'required|string',
        ]);

        // 2. データの登録（statusがrequestに含まれない場合はここで指定可能）
        Asset::create($validated);

        // 3. 一覧画面へリダイレクトし、成功メッセージを表示
        return redirect()->route('admin.assets.index')->with('success', '資産を登録しました');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
