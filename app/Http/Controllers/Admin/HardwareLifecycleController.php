<?php
/**
 * 登録・滅却（ライフサイクル管理）を担当するコントローラー
 * クラス名案: HardwareLifecycleController または HardwareDisposalController
 * 担当範囲:
 *  - サーバー・NW機器の新規登録・自動採番（registerServer）
 *  - 滅却・廃棄処理（disposeServer）
 *  - 撤去完了処理（completeRemoval）
 */

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HardwareAssignment;
use App\Models\Hardware;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class HardwareLifecycleController extends Controller
{
    /**
     * サーバーの新規登録および管理番号の自動採番処理
     */
    public function registerServer(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with('user')->findOrFail($id);
            $applicantInfo = $assignment->applicant_info ?? [];

            if (!$assignment->hardware_id) {
                $latestHardware = Hardware::where('management_number', 'like', 'SV%')
                    ->orderBy('id', 'desc')
                    ->first();

                $nextNumber = 1;
                if ($latestHardware) {
                    $numericPart = (int) str_replace('SV', '', $latestHardware->management_number);
                    $nextNumber = $numericPart + 1;
                }
                $newManagementNumber = 'SV' . sprintf('%05d', $nextNumber);

                $newHardware = Hardware::create([
                    'management_number'    => $newManagementNumber,
                    'category'             => $applicantInfo['category'] ?? 'server',
                    'manufacturer'         => $applicantInfo['manufacturer'] ?? $applicantInfo['maker'] ?? 'メーカー名',
                    'product_name'         => $applicantInfo['product_name'] ?? 'サーバー製品名',
                    'model'                => $applicantInfo['model'] ?? 'MODEL',
                    'status'               => '未設置',
                    'serial_no'            => $applicantInfo['serial_no'] ?? $applicantInfo['serial_number'] ?? 'SN-' . uniqid(),
                    'purchase_source'      => $applicantInfo['purchase_source'] ?? '-',
                    'maintenance_deadline' => $applicantInfo['maintenance_deadline'] ?? null,
                    'user_id'              => $assignment->user_id ?? null,
                    'applicant_name'       => '-',
                    'employee_number'      => '-',
                    'department'           => '-',
                    'location'             => '-',
                ]);

                $assignment->update(['hardware_id' => $newHardware->id]);
            }

            $assignment->update(['status' => '対応中']);

            DB::commit();
            return redirect()->back()->with('message', 'サーバーを台帳に登録し、ステータスを「対応中」に更新しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'サーバー登録中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    /**
     * サーバーの滅却（廃棄）処理 ＆ 紐づくIPアドレス・ハードウェア情報の解放
     */
    public function disposeServer(Request $request, $id)
    {
        Log::info('--- disposeServer START: ID = ' . $id);

        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
            Log::info('Assignment found successfully. Status: ' . $assignment->status);

            $data = $assignment->applicant_info ?? [];

            // ステータスを「滅却完了」に更新
            $assignment->update(['status' => '滅却完了']);
            Log::info('Assignment status update completed.');

            // ハードウェアの特定
            $hardware = $assignment->hardware 
                ?? ($assignment->hardware_id ? Hardware::find($assignment->hardware_id) : null);

            if (!$hardware && isset($data['management_number'])) {
                $hardware = Hardware::where('management_number', $data['management_number'])->first();
            }

            if ($hardware) {
                Log::info('Hardware found (ID: ' . $hardware->id . '). Resetting hardware fields...');
                $hardware->update([
                    'status'                => '滅却済',
                    'employee_number'      => '-',
                    'user_name'            => '-',
                    'department'           => '-',
                    'installation_location' => '-',
                    'maintenance_deadline' => null,
                    'user_id'              => null,
                ]);
                Log::info('Hardware reset completed.');
            }

            DB::commit();
            Log::info('--- disposeServer TRANSACTION COMMITTED SUCCESSFULLY ---');
            
            return redirect()->route('admin.distributions.server-nw.detail-index')
                ->with('success', 'サーバーの滅却処理を完了しました。');
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('!!! disposeServer ERROR: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
            return redirect()->back()->withErrors(['error' => '滅却処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }

    /**
     * 撤去申請の「申請受領（完了にする）」処理 ＆ 紐づくハードウェア・IPアドレスの情報をリセット
     */
    public function completeRemoval(Request $request, $id)
    {
        DB::beginTransaction();
        try {
            $assignment = HardwareAssignment::with(['hardware', 'user'])->findOrFail($id);
            $data = $assignment->applicant_info ?? [];
            
            $assignment->update(['status' => '撤去完了']);

            // ハードウェアの特定（リレーション、hardware_id、または applicant_info からのフォールバック）
            $hardware = $assignment->hardware 
                ?? ($assignment->hardware_id ? Hardware::find($assignment->hardware_id) : null);
            
            if (!$hardware && isset($data['management_number'])) {
                $hardware = Hardware::where('management_number', $data['management_number'])->first();
            }

            if ($hardware) {
                $hardware->update([
                    'status'                => '滅却済',
                    'employee_number'      => '-',
                    'user_name'            => '-',
                    'department'           => '-',
                    'installation_location' => '-',
                    'maintenance_deadline' => null, 
                    'user_id'              => null,
                ]);
            }

            DB::commit();
            return redirect()->back()->with('message', '撤去完了処理を実行し、対象レコードの情報を更新しました。');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => '処理中にエラーが発生しました: ' . $e->getMessage()]);
        }
    }
}