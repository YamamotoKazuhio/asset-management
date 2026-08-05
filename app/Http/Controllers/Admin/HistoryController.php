<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\HardwareAssignment;
use App\Models\ServerRdRequest;
use App\Models\SoftwareRdRequest;
use App\Models\Request as SoftwareRequest;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HistoryController extends Controller
{
    /**
     * 1. PC／スマートデバイス配布・返却申請管理の履歴
     * (対象: PcSmartdeviceDistributionController - ステータスが完了・返却済み等)
     */
    public function pcSmartdeviceHistory(Request $request)
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('status', ['completed', 'returned'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = $data['category'] ?? $assignment->category ?? null;
                return !in_array(strtolower(trim($category)), ['server', 'network']);
            })
            ->values()
            ->map(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtoupper($data['category'] ?? $assignment->category ?? 'PC');
                
                // ステータスや既存のタイプから配布・返却を判別
                if ($assignment->status === 'returned' || str_contains($assignment->type ?? '', 'return')) {
                    $requestType = "{$category} 返却申請";
                } else {
                    $requestType = "{$category} 配布申請";
                }

                return [
                    'id' => $assignment->id,
                    'request_type' => $requestType,
                    'status' => $assignment->status,
                    'user' => $assignment->user,
                    'hardware' => $assignment->hardware,
                    'applicant_data' => $data,
                    'updated_at' => $assignment->updated_at,
                ];
            });

        return Inertia::render('Admin/Histories/Histories-PCSD-index', [
            'histories' => $histories,
            'title' => 'PC／スマートデバイス配布・返却申請 履歴一覧',
        ]);
    }

    /**
     * PC・スマートデバイス配布・返却申請履歴のCSVエクスポート
     */
    public function exportPcSmartdeviceCsv(Request $request): StreamedResponse
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('status', ['completed', 'returned'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = $data['category'] ?? $assignment->category ?? null;
                return !in_array(strtolower(trim($category)), ['server', 'network']);
            });

        $filename = 'pc_smartdevice_histories_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($histories) {
            $handle = fopen('php://output', 'w');
            
            // Excel対応のBOM出力
            fwrite($handle, "\xEF\xBB\xBF");

            // CSVヘッダー
            fputcsv($handle, [
                '申請ID',
                '申請種別',
                '社員番号',
                '氏名',
                '機器カテゴリ',
                '管理番号',
                '機器名',
                'ステータス',
                '更新日時'
            ]);

            // CSVデータ行
            foreach ($histories as $assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtoupper($data['category'] ?? $assignment->category ?? 'PC');
                
                if ($assignment->status === 'returned' || str_contains($assignment->type ?? '', 'return')) {
                    $requestType = "{$category} 返却申請";
                } else {
                    $requestType = "{$category} 配布申請";
                }

                fputcsv($handle, [
                    $assignment->id,
                    $requestType,
                    $assignment->user?->employee_number ?? $data['employee_number'] ?? '-',
                    $assignment->user?->name ?? $data['user_name'] ?? '-',
                    $category,
                    $assignment->hardware?->management_number ?? $data['management_number'] ?? '-',
                    $assignment->hardware?->product_name ?? $data['product_name'] ?? '-',
                    $assignment->status,
                    $assignment->updated_at,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * 2. サーバー／ネットワーク機器 設置・撤去申請管理の履歴
     * (対象: ServerNwDistributionController - ステータスが完了・対応完了・撤去完了等)
     */
     //2-1. サーバー／ネットワーク機器 設置・撤去申請管理の履歴表示

    public function serverNwHistory(Request $request)
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('status', ['完了', '対応完了', '撤去完了', 'completed'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtolower(trim($data['category'] ?? $assignment->category ?? ''));
                // サーバーまたはネットワーク関連のものを抽出
                return in_array($category, ['server', 'network', 'firewall']) 
                    || str_contains(strtolower($assignment->type ?? ''), 'server')
                    || str_contains(strtolower($assignment->type ?? ''), 'network');
            })
            ->values()
            ->map(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $isRemoval = str_contains($assignment->status ?? '', '撤去') || str_contains($assignment->type ?? '', '撤去');
                $requestType = $isRemoval ? 'サーバー／NW 撤去申請' : 'サーバー／NW 設置申請';

                return [
                    'id' => $assignment->id,
                    'request_type' => $requestType,
                    'status' => $assignment->status,
                    'status_label' => $assignment->status,
                    'user' => $assignment->user,
                    'hardware' => $assignment->hardware,
                    'applicant_data' => $data,
                    'location' => $assignment->location ?? $data['location'] ?? '-',
                    'updated_at' => $assignment->updated_at,
                ];
            });

        return Inertia::render('Admin/Histories/Histories-SV-NW-index', [
            'histories' => $histories,
            'title' => 'サーバー／ネットワーク機器 設置・撤去申請 履歴一覧',
        ]);
    }

    //2-2. サーバー／ネットワーク機器履歴のCSVエクスポート
    public function exportServerNwCsv(Request $request): StreamedResponse
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('status', ['完了', '対応完了', '撤去完了', 'completed'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtolower(trim($data['category'] ?? $assignment->category ?? ''));
                return in_array($category, ['server', 'network', 'firewall']) 
                    || str_contains(strtolower($assignment->type ?? ''), 'server')
                    || str_contains(strtolower($assignment->type ?? ''), 'network');
            });

        $filename = 'server_nw_histories_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($histories) {
            $handle = fopen('php://output', 'w');
            
            // Excel対応のBOM出力
            fwrite($handle, "\xEF\xBB\xBF");

            // CSVヘッダー
            fputcsv($handle, [
                '申請ID',
                '申請種別',
                '社員番号',
                '氏名',
                '管理番号',
                '機器名',
                '設置場所',
                'ステータス',
                '更新日時'
            ]);

            // CSVデータ行
            foreach ($histories as $assignment) {
                $data = $assignment->applicant_info ?? [];
                $isRemoval = str_contains($assignment->status ?? '', '撤去') || str_contains($assignment->type ?? '', '撤去');
                $requestType = $isRemoval ? 'サーバー／NW 撤去申請' : 'サーバー／NW 設置申請';

                fputcsv($handle, [
                    $assignment->id,
                    $requestType,
                    $assignment->user?->employee_number ?? $data['employee_number'] ?? '-',
                    $assignment->user?->name ?? $data['user_name'] ?? '-',
                    $assignment->hardware?->management_number ?? $data['management_number'] ?? '-',
                    $assignment->hardware?->product_name ?? $data['product_name'] ?? '-',
                    $assignment->location ?? $data['location'] ?? '-',
                    $assignment->status,
                    $assignment->updated_at,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * 3. サーバー・ネットワーク機器 登録・滅却申請管理の履歴
     * (対象: ServerRdController - ServerRdRequestモデル)
     */
    public function serverNwDetailHistory(Request $request)
    {
        $histories = ServerRdRequest::with(['hardware', 'user'])
            ->whereIn('status', ['completed', '完了', 'approved', 'returned'])
            ->latest()
            ->get();

        return Inertia::render('Admin/Histories/Histories-index', [
            'histories' => $histories,
            'title' => 'サーバー・ネットワーク機器 登録・滅却申請 履歴一覧',
        ]);
    }

    /**
     * 4. ソフトウェア登録・滅却申請管理の履歴
     * (対象: SoftwareRdRequestController - SoftwareRdRequestモデルの承認/滅却済みデータ等)
     */
    public function softwareRdRequestsHistory(Request $request)
    {
        $histories = SoftwareRdRequest::with(['user', 'software'])
            ->whereIn('status', ['approved', 'returned', 'completed'])
            ->latest()
            ->get();

        return Inertia::render('Admin/Histories/Histories-index', [
            'histories' => $histories,
            'title' => 'ソフトウェア登録・滅却申請 履歴一覧',
        ]);
    }

    /**
     * 5. ソフトウェア配布・返却申請管理の履歴
     * (対象: SoftwareRequestController - 完了してレコードが削除される前のデータ、または履歴保持用ステータス)
     */
    public function softwareManagementHistory(Request $request)
    {
        $histories = SoftwareRequest::with(['user', 'software'])
            ->whereIn('status', ['completed', 'approved', 'returned'])
            ->latest()
            ->get();

        return Inertia::render('Admin/Histories/Histories-index', [
            'histories' => $histories,
            'title' => 'ソフトウェア配布・返却申請 履歴一覧',
        ]);
    }

    /**
     * 6. ネットワーク申請承認一覧の履歴
     * (対象: NetworkApprovalController - 完了ステータスのもの)
     */
    public function networkApprovalHistory(Request $request)
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('request_type', ['network', 'network_return'])
            ->where('status', 'completed')
            ->latest()
            ->get();

        return Inertia::render('Admin/Histories/Histories-index', [
            'histories' => $histories,
            'title' => 'ネットワーク申請承認 履歴一覧',
        ]);
    }
}