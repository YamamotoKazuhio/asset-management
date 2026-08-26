<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\HardwareAssignment;
use App\Models\ServerRdRequest;
use App\Models\SoftwareRdRequest;
use App\Models\SoftwareAssignment;
use App\Models\Request as SoftwareRequest;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HistoryController extends Controller
{
    /**
     * 1. PC／スマートデバイス配布・返却申請管理の履歴
     */
    public function pcSmartdeviceHistory(Request $request)
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->whereIn('status', ['completed', 'returned', 'return_pending', 'return_waiting', '返却済み'])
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
                
                $statusStr = strtolower((string)$assignment->status);
                $reqTypeStr = strtolower((string)$assignment->request_type);
                $appReqType = strtolower((string)($data['request_type'] ?? ''));
                $isReturnFlag = !empty($data['is_return']) || str_contains(strtolower(json_encode($data)), 'return') || str_contains(strtolower(json_encode($data)), '返却');

                $isReturn = in_array($assignment->status, ['returned', 'return_pending', 'return_waiting', '返却済み'])
                    || str_contains($statusStr, 'return')
                    || str_contains($statusStr, '返却')
                    || str_contains($reqTypeStr, 'return')
                    || str_contains($reqTypeStr, '返却')
                    || str_contains($appReqType, 'return')
                    || str_contains($appReqType, '返却')
                    || $isReturnFlag;

                $requestType = $isReturn ? "{$category} 返却申請" : "{$category} 配布申請";

                $statusMap = [
                    'completed'      => '完了',
                    'returned'       => '返却済み',
                    '返却済み'       => '返却済み',
                    'return_pending' => '返却申請中',
                    'return_waiting' => '返却待ち',
                ];
                $statusLabel = $statusMap[$assignment->status] ?? $assignment->status;

                return [
                    'id' => $assignment->id,
                    'request_type' => $requestType,
                    'status' => $statusLabel,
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
            ->whereIn('status', ['completed', 'returned', 'return_pending', 'return_waiting', '返却済み'])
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
            fwrite($handle, "\xEF\xBB\xBF");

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

            foreach ($histories as $assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtoupper($data['category'] ?? $assignment->category ?? 'PC');
                
                $statusStr = strtolower((string)$assignment->status);
                $reqTypeStr = strtolower((string)$assignment->request_type);
                $appReqType = strtolower((string)($data['request_type'] ?? ''));
                $isReturnFlag = !empty($data['is_return']) || str_contains(strtolower(json_encode($data)), 'return') || str_contains(strtolower(json_encode($data)), '返却');

                $isReturn = in_array($assignment->status, ['returned', 'return_pending', 'return_waiting', '返却済み'])
                    || str_contains($statusStr, 'return')
                    || str_contains($statusStr, '返却')
                    || str_contains($reqTypeStr, 'return')
                    || str_contains($reqTypeStr, '返却')
                    || str_contains($appReqType, 'return')
                    || str_contains($appReqType, '返却')
                    || $isReturnFlag;

                $requestType = $isReturn ? "{$category} 返却申請" : "{$category} 配布申請";

                $statusMap = [
                    'completed'      => '完了',
                    'returned'       => '返却済み',
                    '返却済み'       => '返却済み',
                    'return_pending' => '返却申請中',
                    'return_waiting' => '返却待ち',
                ];
                $statusLabel = $statusMap[$assignment->status] ?? $assignment->status;

                fputcsv($handle, [
                    $assignment->id,
                    $requestType,
                    $assignment->user?->employee_number ?? $data['employee_number'] ?? '-',
                    $assignment->user?->name ?? $data['user_name'] ?? '-',
                    $category,
                    $assignment->hardware?->management_number ?? $data['management_number'] ?? '-',
                    $assignment->hardware?->product_name ?? $data['product_name'] ?? '-',
                    $statusLabel,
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
     */
    public function serverNwHistory(Request $request)
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtolower(trim($data['category'] ?? $assignment->category ?? ''));
                $reqType = strtolower(trim($assignment->request_type ?? ''));
                
                return in_array($category, ['server', 'network', 'firewall']) 
                    || str_contains($reqType, 'server')
                    || str_contains($reqType, 'network')
                    || str_contains($reqType, 'サーバー')
                    || str_contains($reqType, 'ネットワーク');
            })
            ->values()
            ->map(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                
                $statusStr = (string)$assignment->status;
                $reqTypeStr = (string)$assignment->request_type;
                $appReqType = (string)($data['request_type'] ?? '');
                $jsonInfo = json_encode($data);

                $isRemoval = str_contains($statusStr, '撤去') 
                    || str_contains($statusStr, '返却')
                    || stripos($statusStr, 'return') !== false
                    || stripos($statusStr, 'removal') !== false
                    || str_contains($reqTypeStr, '撤去')
                    || str_contains($reqTypeStr, '返却')
                    || stripos($reqTypeStr, 'return') !== false
                    || stripos($reqTypeStr, 'removal') !== false
                    || str_contains($appReqType, '撤去')
                    || str_contains($appReqType, '返却')
                    || stripos($appReqType, 'return') !== false
                    || stripos($appReqType, 'removal') !== false
                    || !empty($data['is_removal'])
                    || !empty($data['is_return'])
                    || str_contains($jsonInfo, '撤去')
                    || str_contains($jsonInfo, '返却')
                    || stripos($jsonInfo, 'return') !== false
                    || stripos($jsonInfo, 'removal') !== false;
                
                $requestType = $isRemoval ? 'サーバー／NW 撤去・返却申請' : 'サーバー／NW 設置申請';

                $statusMap = [
                    'pending'        => '申請受領待ち',
                    'processing'     => '申請受領済み',
                    'in_progress'    => '作業中',
                    'approved'       => '承認済み',
                    'completed'      => '完了',
                    'closed'         => '完了',
                    'returned'       => '返却済み',
                    'rejected'       => '却下',
                    'return_pending' => '返却申請中',
                    'return_waiting' => '返却待ち',
                ];
                
                $statusLabel = $statusMap[$assignment->status] ?? $assignment->status;

                return [
                    'id' => $assignment->id,
                    'request_type' => $requestType,
                    'status' => $statusLabel,
                    'status_label' => $statusLabel,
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

    /**
     * サーバー／ネットワーク機器 設置・撤去申請履歴のCSVエクスポート
     */
    public function exportServerNwCsv(Request $request): StreamedResponse
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtolower(trim($data['category'] ?? $assignment->category ?? ''));
                $reqType = strtolower(trim($assignment->request_type ?? ''));
                
                return in_array($category, ['server', 'network', 'firewall']) 
                    || str_contains($reqType, 'server')
                    || str_contains($reqType, 'network')
                    || str_contains($reqType, 'サーバー')
                    || str_contains($reqType, 'ネットワーク');
            });

        $filename = 'server_nw_histories_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($histories) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                '申請ID',
                '申請種別',
                '社員番号',
                '氏名',
                '機器カテゴリ',
                '管理番号',
                '機器名',
                '設置場所',
                'ステータス',
                '更新日時'
            ]);

            foreach ($histories as $assignment) {
                $data = $assignment->applicant_info ?? [];
                
                $statusStr = (string)$assignment->status;
                $reqTypeStr = (string)$assignment->request_type;
                $appReqType = (string)($data['request_type'] ?? '');
                $jsonInfo = json_encode($data);

                $isRemoval = str_contains($statusStr, '撤去') 
                    || str_contains($statusStr, '返却')
                    || stripos($statusStr, 'return') !== false
                    || stripos($statusStr, 'removal') !== false
                    || str_contains($reqTypeStr, '撤去')
                    || str_contains($reqTypeStr, '返却')
                    || stripos($reqTypeStr, 'return') !== false
                    || stripos($reqTypeStr, 'removal') !== false
                    || str_contains($appReqType, '撤去')
                    || str_contains($appReqType, '返却')
                    || stripos($appReqType, 'return') !== false
                    || stripos($appReqType, 'removal') !== false
                    || !empty($data['is_removal'])
                    || !empty($data['is_return'])
                    || str_contains($jsonInfo, '撤去')
                    || str_contains($jsonInfo, '返却')
                    || stripos($jsonInfo, 'return') !== false
                    || stripos($jsonInfo, 'removal') !== false;
                
                $requestType = $isRemoval ? 'サーバー／NW 撤去・返却申請' : 'サーバー／NW 設置申請';

                $statusMap = [
                    'pending'        => '申請受領待ち',
                    'processing'     => '申請受領済み',
                    'in_progress'    => '作業中',
                    'approved'       => '承認済み',
                    'completed'      => '完了',
                    'closed'         => '完了',
                    'returned'       => '返却済み',
                    'rejected'       => '却下',
                    'return_pending' => '返却申請中',
                    'return_waiting' => '返却待ち',
                ];
                
                $statusLabel = $statusMap[$assignment->status] ?? $assignment->status;

                fputcsv($handle, [
                    $assignment->id,
                    $requestType,
                    $assignment->user?->employee_number ?? $data['employee_number'] ?? '-',
                    $assignment->user?->name ?? $data['user_name'] ?? '-',
                    $data['category'] ?? $assignment->category ?? '-',
                    $assignment->hardware?->management_number ?? $data['management_number'] ?? '-',
                    $assignment->hardware?->product_name ?? $data['product_name'] ?? '-',
                    $assignment->location ?? $data['location'] ?? '-',
                    $statusLabel,
                    $assignment->updated_at,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * 3-1. サーバー・ネットワーク機器 登録・滅却申請管理の履歴
     */
    public function serverNwDetailHistory(Request $request)
    {
        $rdRequests = ServerRdRequest::with(['hardware', 'user'])
            ->whereIn('status', ['completed', '完了', '作業完了', '撤去完了', 'dispose_completed'])
            ->latest()
            ->get()
            ->map(function ($rdRequest) {
                $statusRaw = trim((string)($rdRequest->status ?? ''));
                $statusLabel = match ($statusRaw) {
                    'completed', '完了', '作業完了' => '完了',
                    '撤去完了', 'dispose_completed' => '撤去完了',
                    default => $statusRaw ?: '完了',
                };

                return [
                    'id' => $rdRequest->id,
                    'request_type' => $rdRequest->request_type ?? '新設・変更',
                    'status' => $statusLabel,
                    'status_label' => $statusLabel,
                    'user' => $rdRequest->user,
                    'hardware' => $rdRequest->hardware,
                    'applicant_data' => $rdRequest->toArray(),
                    'location' => $rdRequest->location ?? '-',
                    'updated_at' => $rdRequest->updated_at,
                ];
            });

        return Inertia::render('Admin/Histories/Histories-SV-detail-index', [
            'histories' => $rdRequests,
            'title' => 'サーバー・ネットワーク機器 登録・滅却申請 履歴一覧',
        ]);
    }

    /**
     * 3-2. サーバー・ネットワーク機器 登録・滅却申請履歴のCSVエクスポート
     */
    public function exportServerNwDetailCsv(Request $request): StreamedResponse
    {
        $rdRequests = ServerRdRequest::with(['hardware', 'user'])
            ->whereIn('status', ['completed', '完了', '作業完了', '撤去完了', 'dispose_completed'])
            ->latest()
            ->get();

        $filename = 'server_nw_detail_histories_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($rdRequests) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF"); // UTF-8 BOM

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

            foreach ($rdRequests as $rdRequest) {
                $statusRaw = trim((string)($rdRequest->status ?? ''));
                $statusLabel = match ($statusRaw) {
                    'completed', '完了', '作業完了' => '完了',
                    '撤去完了', 'dispose_completed' => '撤去完了',
                    default => $statusRaw ?: '完了',
                };

                fputcsv($handle, [
                    $rdRequest->id,
                    $rdRequest->request_type ?? '新設・変更',
                    $rdRequest->user?->employee_number ?? '-',
                    $rdRequest->user?->name ?? '-',
                    $rdRequest->hardware?->management_number ?? '-',
                    $rdRequest->hardware?->product_name ?? '-',
                    $rdRequest->location ?? '-',
                    $statusLabel,
                    $rdRequest->updated_at,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * 4-2. ソフトウェア配布・返却申請管理の履歴
     */
    public function softwareManagementHistory(Request $request)
    {
        $histories = SoftwareRequest::with(['software', 'user'])
            ->whereIn('status', ['completed', 'returned', '完了', '返却済み', '承認済み'])
            ->latest()
            ->get()
            ->map(function ($softwareRequest) {
                $statusRaw = $softwareRequest->status;
                
                if ($softwareRequest->type === 'return' || in_array($statusRaw, ['returned', '返却済み'])) {
                    $status = 'returned';
                } else {
                    $status = 'approved'; 
                }

                return [
                    'id' => $softwareRequest->id,
                    'type' => $softwareRequest->type,
                    'request_type' => $softwareRequest->type === 'return' ? '返却申請' : '配布申請',
                    'status' => $status,
                    'user' => $softwareRequest->user,
                    'software' => $softwareRequest->software,
                    'created_at' => $softwareRequest->created_at ? $softwareRequest->created_at->format('Y-m-d H:i:s') : '-',
                    'updated_at' => $softwareRequest->updated_at ? $softwareRequest->updated_at->format('Y-m-d H:i:s') : '-',
                ];
            });

        return Inertia::render('Admin/Histories/Histories-Software-Index', [
            'histories' => $histories,
            'title' => 'ソフトウェア配布・返却申請管理 履歴一覧',
        ]);
    }

    /**
     * 4-2. ソフトウェア配布・返却申請管理履歴のCSVエクスポート
     */
    public function exportSoftwareManagementCsv(Request $request): StreamedResponse
    {
        $histories = SoftwareRequest::with(['software', 'user'])
            ->whereIn('status', ['completed', 'returned', '完了', '返却済み', '承認済み'])
            ->latest()
            ->get();

        $filename = 'software_management_histories_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($histories) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF"); // UTF-8 BOM

            fputcsv($handle, [
                '申請ID',
                '申請種別',
                '社員番号',
                '氏名',
                'ソフトウェア名',
                'ステータス',
                '申請日時',
                '更新日時'
            ]);

            foreach ($histories as $softwareRequest) {
                $statusRaw = $softwareRequest->status;
                
                if ($softwareRequest->type === 'return' || in_array($statusRaw, ['returned', '返却済み'])) {
                    $statusLabel = '返却済み';
                    $requestType = '返却申請';
                } else {
                    $statusLabel = '承認済み（配布）';
                    $requestType = '配布申請';
                }

                fputcsv($handle, [
                    $softwareRequest->id,
                    $requestType,
                    $softwareRequest->user?->employee_number ?? '-',
                    $softwareRequest->user?->name ?? '-',
                    $softwareRequest->software?->product_name ?? '-',
                    $statusLabel,
                    $softwareRequest->created_at ? $softwareRequest->created_at->format('Y-m-d H:i:s') : '-',
                    $softwareRequest->updated_at ? $softwareRequest->updated_at->format('Y-m-d H:i:s') : '-',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * 5. ソフトウェア登録・滅却申請管理の履歴
     */
    public function softwareRdRequestsHistory(Request $request)
    {
        $rdRequests = SoftwareRdRequest::with(['software', 'user'])
            ->whereIn('status', ['completed', '完了', '作業完了', '撤去完了', 'dispose_completed', 'approved', 'returned'])
            ->latest()
            ->get()
            ->map(function ($rdRequest) {
                $statusRaw = trim((string)($rdRequest->status ?? ''));
                $statusLabel = match ($statusRaw) {
                    'completed', '完了', '作業完了' => '完了',
                    '撤去完了', 'dispose_completed' => '撤去完了',
                    'approved' => '承認済み・登録完了',
                    'returned' => '滅却済み',
                    default => $statusRaw ?: '完了',
                };

                return [
                    'id' => $rdRequest->id,
                    'request_type' => $rdRequest->request_type ?? 'ソフトウェア登録・滅却',
                    'status' => $statusRaw,
                    'status_label' => $statusLabel,
                    'user' => $rdRequest->user,
                    'software' => $rdRequest->software ?? null,
                    'manufacturer' => $rdRequest->manufacturer ?? $rdRequest->software?->maker ?? '-',
                    'product_name' => $rdRequest->product_name ?? $rdRequest->software?->product_name ?? '-',
                    'version' => $rdRequest->version ?? $rdRequest->software?->version ?? '-',
                    'applicant_data' => $rdRequest->toArray(),
                    'location' => $rdRequest->location ?? '-',
                    'updated_at' => $rdRequest->updated_at,
                ];
            });

        return Inertia::render('Admin/Histories/Histories-SoftwareRD-Index', [
            'histories' => $rdRequests,
            'title'     => 'ソフトウェア登録・滅却申請 履歴一覧',
        ]);
    }

    /**
     * 5-2. ソフトウェア登録・滅却申請管理履歴のCSVエクスポート
     */
    public function exportSoftwareRdRequestsCsv(Request $request): StreamedResponse
    {
        $rdRequests = SoftwareRdRequest::with(['software', 'user'])
            ->whereIn('status', ['completed', '完了', '作業完了', '撤去完了', 'dispose_completed', 'approved', 'returned'])
            ->latest()
            ->get();

        $filename = 'software_rd_requests_histories_' . date('Ymd_His') . '.csv';

        return response()->streamDownload(function () use ($rdRequests) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                '申請ID',
                '申請種別',
                '社員番号',
                '氏名',
                'メーカー',
                'プロダクト名',
                'バージョン',
                '設置場所',
                'ステータス',
                '更新日時'
            ]);

            foreach ($rdRequests as $rdRequest) {
                $statusRaw = trim((string)($rdRequest->status ?? ''));
                $statusLabel = match ($statusRaw) {
                    'completed', '完了', '作業完了' => '完了',
                    '撤去完了', 'dispose_completed' => '撤去完了',
                    'approved' => '承認済み・登録完了',
                    'returned' => '滅却済み',
                    default => $statusRaw ?: '完了',
                };

                fputcsv($handle, [
                    $rdRequest->id,
                    $rdRequest->request_type ?? 'ソフトウェア登録・滅却',
                    $rdRequest->user?->employee_number ?? '-',
                    $rdRequest->user?->name ?? '-',
                    $rdRequest->manufacturer ?? $rdRequest->software?->maker ?? '-',
                    $rdRequest->product_name ?? $rdRequest->software?->product_name ?? '-',
                    $rdRequest->version ?? $rdRequest->software?->version ?? '-',
                    $rdRequest->location ?? '-',
                    $statusLabel,
                    $rdRequest->updated_at,
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * 6. ネットワーク申請管理の履歴
     */
    public function networkApprovalHistory(Request $request)
    {
        $histories = HardwareAssignment::with(['hardware', 'user'])
            ->latest()
            ->get()
            ->filter(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                $category = strtolower(trim($data['category'] ?? $assignment->category ?? ''));
                $reqType = strtolower(trim($assignment->request_type ?? ''));
                
                return in_array($category, ['network', 'firewall', 'router', 'switch']) 
                    || str_contains($reqType, 'network')
                    || str_contains($reqType, 'ネットワーク');
            })
            ->values()
            ->map(function ($assignment) {
                $data = $assignment->applicant_info ?? [];
                
                $reqTypeStr = strtolower((string)$assignment->request_type);
                $appReqType = strtolower((string)($data['request_type'] ?? ''));
                $statusStr = strtolower((string)$assignment->status);
                $jsonInfo = strtolower(json_encode($data));

                $isReturn = str_contains($reqTypeStr, 'return')
                    || str_contains($reqTypeStr, '撤去')
                    || str_contains($reqTypeStr, '返却')
                    || str_contains($appReqType, 'return')
                    || str_contains($appReqType, '撤去')
                    || str_contains($appReqType, '返却')
                    || str_contains($statusStr, 'return')
                    || str_contains($statusStr, '撤去')
                    || str_contains($statusStr, '返却')
                    || str_contains($jsonInfo, 'return')
                    || str_contains($jsonInfo, '撤去')
                    || str_contains($jsonInfo, '返却');

                $requestType = $isReturn ? 'ネットワーク 撤去申請 (network_return)' : 'ネットワーク 設置申請 (network)';

                $statusMap = [
                    'pending'        => '申請受領待ち',
                    'processing'     => '申請受領済み',
                    'in_progress'    => '作業中',
                    'approved'       => '承認済み',
                    'completed'      => '完了',
                    'closed'         => '完了',
                    'returned'       => '返却済み',
                    'rejected'       => '却下',
                    'return_pending' => '返却申請中',
                    'return_waiting' => '返却待ち',
                ];
                
                $statusLabel = $statusMap[$assignment->status] ?? $assignment->status;

                return [
                    'id' => $assignment->id,
                    'request_type' => $requestType,
                    'status' => $statusLabel,
                    'status_label' => $statusLabel,
                    'user' => $assignment->user,
                    'hardware' => $assignment->hardware,
                    'applicant_data' => $data,
                    'updated_at' => $assignment->updated_at,
                ];
            });

        return Inertia::render('Admin/Histories/Histories-SV-NW-index', [
            'histories' => $histories,
            'title' => 'ネットワーク申請 履歴一覧',
        ]);
    }
}