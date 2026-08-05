<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NetworkDevice;
use App\Models\Hardware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use App\Traits\HasNetworkRanges;

class NetworkDeviceController extends Controller
{
    use HasNetworkRanges;

    private $viewMap = [
        'network'  => 'Admin/Network/Network_ip',
        'server'   => 'Admin/Network/Server_ip',
        'firewall' => 'Admin/Network/FW_ip',
    ];

    public function index(Request $request, $category = null)
    {
        if (!$category || !isset($this->viewMap[$category])) {
            return Inertia::render('Admin/Network/Index', [
                'devices' => [],
                'currentCategory' => null
            ]);
        }

        $allIps = [];
        $startLong = ip2long($this->ranges[$category]['min']);
        $endLong = ip2long($this->ranges[$category]['max']);

        for ($i = $startLong; $i <= $endLong; $i++) {
            $ip = long2ip($i);
            $allIps[$ip] = [
                'ip_address' => $ip,
                'category' => $category,
                'is_registered' => false,
                'management_number' => '-',
                'product_name' => '-',
                'location' => '-',
                'employee_number' => '-',
                'applicant_name' => '-',
                'department' => '-',
            ];
        }

        // 登録されているネットワークデバイスと、もし存在すれば対応するハードウェア情報をまとめて取得
        $registeredDevices = NetworkDevice::where('category', $category)->get();
        
        foreach ($registeredDevices as $device) {
            if (isset($allIps[$device->ip_address])) {
                $hardware = null;
                if (!empty($device->management_number) && $device->management_number !== '-') {
                    $hardware = Hardware::where('management_number', $device->management_number)->first();
                }

                $allIps[$device->ip_address] = [
                    'id' => $device->id,
                    'ip_address' => $device->ip_address,
                    'category' => $device->category,
                    'is_registered' => true,
                    'management_number' => ($device->management_number && $device->management_number !== '-') ? $device->management_number : ($hardware?->management_number ?? '-'),
                    'product_name' => ($device->product_name && $device->product_name !== '-') ? $device->product_name : ($hardware?->product_name ?? '-'),
                    'location' => ($device->location && $device->location !== '-') ? $device->location : ($hardware?->location ?? '-'),
                    'employee_number' => $device->employee_number ?? '-',
                    'applicant_name' => $device->applicant_name ?? '-',
                    'department' => $device->department ?? '-',
                ];
            }
        }

        return Inertia::render($this->viewMap[$category], [
            'devices' => array_values($allIps),
            'currentCategory' => $category
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateDevice($request);
        NetworkDevice::create($validated);
        return redirect()->back()->with('message', '登録しました。');
    }

    public function update(Request $request, $id)
    {
        $validated = $this->validateDevice($request, $id);
        NetworkDevice::findOrFail($id)->update($validated);
        return redirect()->back()->with('message', '更新しました。');
    }

    public function destroy($id)
    {
        NetworkDevice::findOrFail($id)->delete();
        return redirect()->back()->with('message', '削除しました。');
    }

    public function import(Request $request)
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt']);
        
        $path = $request->file('file')->getRealPath();
        $file = fopen($path, 'r');
        fgetcsv($file);

        DB::beginTransaction();
        try {
            while (($row = fgetcsv($file)) !== false) {
                $ip = $row[0];
                $device = NetworkDevice::where('ip_address', $ip)->first();
                
                $data = [
                    'ip_address'        => $ip,
                    'management_number' => $row[1] ?? null,
                    'product_name'      => $row[2] ?? null,
                    'location'          => $row[3] ?? null,
                    'employee_number'   => $row[4] ?? null,
                    'applicant_name'    => $row[5] ?? null,
                    'department'        => $row[6] ?? null,
                    'category'          => $request->category,
                ];

                $device ? $device->update($data) : NetworkDevice::create($data);
            }
            DB::commit();
            return redirect()->back()->with('message', 'インポート完了');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['file' => 'エラーが発生しました']);
        } finally {
            fclose($file);
        }
    }

    private function validateDevice(Request $request, $id = null)
    {
        return $request->validate([
            'ip_address'        => ['required', 'ip'],
            'management_number' => 'nullable|string',
            'product_name'      => 'nullable|string',
            'category'          => 'required|in:network,server,firewall',
            'location'          => 'nullable|string',
            'employee_number'   => 'nullable|string',
            'applicant_name'    => 'nullable|string',
            'department'        => 'nullable|string',
        ]);
    }
}