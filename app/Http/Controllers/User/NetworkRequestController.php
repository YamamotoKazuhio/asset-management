<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Hardware;
use App\Models\HardwareAssignment;
use App\Models\NetworkDevice;

class NetworkRequestController extends Controller
{
    // 1. 申請一覧・ステータス確認画面（ネットワークメニュー画面）
    public function index(Request $request)
    {
        $user = $request->user();

        // ログインユーザーに紐づく「利用申請(network)」と「返却申請(network_return)」の両方を取得する
        $networkRequests = \App\Models\HardwareAssignment::with('hardware')
            ->where('user_id', $user->id)
            ->whereIn('request_type', ['network', 'network_return']) // 条件を修正
            ->latest()
            ->get();

        return Inertia::render('User/Network/NetworkMenu', [
            'networkRequests' => $networkRequests,
        ]);
    }

    // 2. 利用申請フォーム表示
    public function create(Request $request)
    {
        $user = $request->user();

        $userPcs = Hardware::where('user_id', $user->id)
            ->where('category', 'pc')
            ->get();

        $servers = Hardware::where('user_id', $user->id)
            ->where('category', 'server')
            ->get();
    
        $firewallManagementNumbers = NetworkDevice::where('category', 'firewall')
            ->pluck('management_number')
            ->toArray();

        $userPcs = $userPcs->reject(function ($pc) use ($firewallManagementNumbers) {
            return in_array($pc->management_number, $firewallManagementNumbers);
        });

        $serverAndFirewallManagementNumbers = NetworkDevice::whereIn('category', ['server', 'firewall'])
            ->pluck('management_number')
            ->toArray();

        $servers = $servers->reject(function ($server) use ($serverAndFirewallManagementNumbers) {
            return in_array($server->management_number, $serverAndFirewallManagementNumbers);
        });

        $firewallIpList = []; 
        $serverIpList = [];   

        return Inertia::render('User/Network/NetworkRegisterCreate', [
            'servers' => $servers->values(), 
            'userPcs' => $userPcs->values(), 
            'firewallIpList' => $firewallIpList, 
            'serverIpList' => $serverIpList,   
        ]);
    }

    // 3. 利用申請の保存処理
    public function store(Request $request)
    {
        $request->validate([
            'device_type' => 'required|in:pc,server',
            'device_id'   => 'required',
            'network_env' => 'required',
        ]);

        $user = $request->user();
        $hardware = \App\Models\Hardware::findOrFail($request->device_id);

        \App\Models\HardwareAssignment::create([
            'hardware_id'     => $hardware->id,
            'user_id'         => $user->id,
            'status'          => 'pending',
            'assigned_table'  => $request->network_env,
            'request_type'    => 'network',
            'location'        => $hardware->location ?? '本社',
            'department'      => $user->department ?? '総務部',
            'employee_number' => $user->employee_number ?? '0000000001',
            'applicant_name'  => $user->name ?? '',
            'applicant_info'  => $user->name ?? '',
        ]);

        return redirect()->route('requests.network.list')->with('success', 'ネットワーク利用申請を送信しました。');
    }

    // 4. 利用申請の取り消し（削除）処理
    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        $networkRequest = \App\Models\HardwareAssignment::where('id', $id)
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->firstOrFail();

        $networkRequest->delete();

        return redirect()->route('requests.network.list')->with('success', 'ネットワーク利用申請を取り消しました。');
    }
    
    // 5. 廃止申請フォーム表示
    public function returnCreate(Request $request)
    {
        $user = $request->user();

        // ログインユーザーが所有するハードウェア一覧を取得
        $hardwares = \App\Models\Hardware::where('user_id', $user->id)->get();

        // 各ハードウェアの管理番号に対応する network_devices の IPアドレスを取得して付与する
        $hardwares->each(function ($hardware) {
            $networkDevice = NetworkDevice::where('management_number', $hardware->management_number)->first();
            // ネットワーク機器台帳に登録されているIPアドレスをオブジェクトに追加
            $hardware->ip_address = $networkDevice ? $networkDevice->ip_address : null;
        });

        return Inertia::render('User/Network/NetworkReturnCreate', [
            'hardwares' => $hardwares,
        ]);
    }

    // 6. ネットワーク返却（廃止）申請の保存処理
    public function returnStore(Request $request)
    {
        $request->validate([
            'device_id' => 'required',
        ]);

        $user = $request->user();
        $hardware = \App\Models\Hardware::findOrFail($request->device_id);

        \App\Models\HardwareAssignment::create([
            'hardware_id'     => $hardware->id,
            'user_id'         => $user->id,
            'status'          => 'pending',
            'request_type'    => 'network_return',
            'location'        => $hardware->location ?? '本社',
            'department'      => $user->department ?? '総務部',
            'employee_number' => $user->employee_number ?? '0000000001',
            'applicant_name'  => $user->name ?? '',
            'applicant_info'  => $user->name ?? '',
        ]);

        return redirect()->route('requests.network.list')->with('success', 'ネットワーク廃止（返却）申請を送信しました。');
    }
}