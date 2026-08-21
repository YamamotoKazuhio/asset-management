<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\{
    AssetController, 
    LicenseController, 
    HardwareController, 
    SoftwareController, 
    UserController, 
    HardwareDistributionTopController,
    PcSmartdeviceDistributionController,
    ServerNwDistributionController,
    ServerRdController,
    SoftwareRequestController as AdminSoftwareRequestController,
    SoftwareRdRequestController as AdminSoftwareRdRequestController,
    NetworkDeviceController,
    HardwareLifecycleController,
    NetworkApprovalController,
    HistoryController, 
};
use App\Http\Controllers\User\{
    HardwareRequestController as UserHardwareRequestController,
    ServerIRRequestController,
    ServerRDRequestController,
    EquipmentOwnedController, 
    UserSoftwareController,
    NetworkRequestController,
    SoftwareRDRequestController
};
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// トップページ
Route::get('/', fn() => Inertia::render('TopPage'));

// 認証済みグループ
Route::middleware(['auth', 'verified'])->group(function () {

    // 一般ユーザー用（AuthenticatedSessionControllerが参照するため 'dashboard' に設定）
    Route::get('/dashboard', fn() => redirect()->route('user.dashboard'))->name('dashboard');
    Route::get('/user-dashboard', fn() => Inertia::render('User/UserDashboard'))->name('user.dashboard');

    // --- プロフィール管理 ---
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // --- 一般ユーザー：ハードウェア申請管理（PC・スマートデバイス用） ---
    Route::get('/requests/pc-sd/list', [UserHardwareRequestController::class, 'index'])->name('requests.pc_sd_list');
    Route::get('/requests/pc-sd/my-list', [EquipmentOwnedController::class, 'myList'])->name('requests.pc_sd_my_list');
    Route::patch('/requests/pc-sd/{id}/hide', [UserHardwareRequestController::class, 'hideRecord'])->name('requests.pc_sd_hide');
    Route::get('/requests/home', [UserHardwareRequestController::class, 'index'])->name('home');
    Route::get('/requests/pc-sd/create', [UserHardwareRequestController::class, 'create'])->name('requests.create');
    Route::get('/requests/pc-sd/return-create', [UserHardwareRequestController::class, 'returnCreate'])->name('requests.return_create');
    Route::post('/requests', [UserHardwareRequestController::class, 'store'])->name('requests.store');
    
    // 編集・更新・削除ルート（URLを /requests/pc-sd/{id} に統一し、名前も競合しないよう修正）
    Route::get('/requests/pc-sd/{id}/edit', [UserHardwareRequestController::class, 'edit'])->name('requests.pc_sd_edit');
    Route::put('/requests/pc-sd/{id}', [UserHardwareRequestController::class, 'update'])->name('requests.pc_sd_update');
    Route::delete('/requests/pc-sd/{id}', [UserHardwareRequestController::class, 'destroy'])->name('requests.pc_sd_destroy');

    // --- サーバー・NW機器関連（IR関連：ServerIRRequestController） ---
    Route::get('/requests/sv-nw/IR/menu', [ServerIRRequestController::class, 'serverOperationMenu'])->name('requests.server_operation_menu');
    Route::get('/requests/sv-nw/IR/list', [ServerIRRequestController::class, 'serverIndex'])->name('requests.server_list');
    Route::get('/requests/sv-nw/IR/my-list', [ServerIRRequestController::class, 'serverMyList'])->name('requests.server_my_list');
    Route::get('/requests/sv-nw/IR/create', [ServerIRRequestController::class, 'serverCreate'])->name('requests.server_create');
    Route::post('/requests/sv-nw/IR/store', [ServerIRRequestController::class, 'serverStore'])->name('requests.server_store');
    Route::get('/requests/sv-nw/IR/removal', [ServerIRRequestController::class, 'serverRemovalCreate'])->name('requests.server_removal.create');
    Route::post('/requests/sv-nw/IR/removal', [ServerIRRequestController::class, 'serverReturnStore'])->name('requests.server_return_create');
    Route::get('/requests/sv-nw/IR/{id}/edit', [ServerIRRequestController::class, 'edit'])->name('requests.server_edit');
    Route::put('/requests/sv-nw/IR/{id}', [ServerIRRequestController::class, 'update'])->name('requests.server_update');
    Route::delete('/requests/sv-nw/IR/{id}', [ServerIRRequestController::class, 'destroy'])->name('requests.server_destroy');

    // --- サーバー・NW機器関連（RD関連：ServerRDRequestController） ---
    Route::get('/requests/sv-nw/RD/menu', [ServerRDRequestController::class, 'serverMenu'])->name('requests.server_menu');
    Route::get('/requests/sv-nw/RD/list', [ServerRDRequestController::class, 'serverRdIndex'])->name('requests.server_rd_list');
    Route::get('/requests/sv-nw/RD/create', [ServerRDRequestController::class, 'serverRegisterCreate'])->name('requests.server_register_create');
    Route::post('/requests/server-register-store', [ServerRDRequestController::class, 'serverRegisterStore'])->name('requests.server_register_store');
    Route::get('/requests/sv-nw/RD/removal', [ServerRDRequestController::class, 'serverDisposeCreate'])->name('requests.serverRD_return_create');
    Route::post('/requests/sv-nw/RD/removal', [ServerRDRequestController::class, 'serverDisposeStore'])->name('requests.serverRD_return_store');
    Route::get('/requests/sv-nw/RD/{id}/edit', [ServerRDRequestController::class, 'serverEdit'])->name('requests.server_rd_edit');
    Route::delete('/requests/sv-nw/RD/{id}', [ServerRDRequestController::class, 'destroy'])->name('requests.server_rd_destroy');

    // --- 一般ユーザー：ネットワーク利用・廃止申請管理 ---
    Route::get('/requests/network/list', [NetworkRequestController::class, 'index'])->name('requests.network.list');
    Route::get('/requests/network/create', [NetworkRequestController::class, 'create'])->name('requests.network.create');
    Route::post('/requests/network-store', [NetworkRequestController::class, 'store'])->name('requests.network.store');
    Route::get('/requests/network/return', [NetworkRequestController::class, 'returnCreate'])->name('requests.network.return.create');
    Route::post('/requests/network-return', [NetworkRequestController::class, 'returnStore'])->name('requests.network.return.store');
    Route::delete('/requests/network/{id}/cancel', [NetworkRequestController::class, 'destroy'])->name('requests.network.cancel');
    Route::post('/requests/network/{id}/complete', [NetworkRequestController::class, 'complete'])->name('requests.network.complete');

    // --- 一般ユーザー：ソフトウェア申請管理 ---
    Route::get('/software/requests/order', [UserSoftwareController::class, 'index'])->name('software-requests.index');
    Route::get('/software/requests/order/create', [UserSoftwareController::class, 'create'])->name('software-requests.create');
    Route::post('/software-requests', [UserSoftwareController::class, 'store'])->name('software-requests.store');
    Route::delete('/software-requests/{id}', [UserSoftwareController::class, 'destroy'])->name('software-requests.destroy');
    Route::patch('/software-requests/{id}/hide', [UserSoftwareController::class, 'hide'])->name('software-requests.hide'); // ★ 追加：一般ユーザー用の確認済み（非表示）ルート
    Route::get('/software/my-list', [UserSoftwareController::class, 'list'])->name('my_softwares.index');

    // --- 一般ユーザー：ソフトウェア登録・滅却申請管理 ---
    Route::get('/requests/software/RD/list', [SoftwareRDRequestController::class, 'index'])->name('requests.software_rd_list');
    Route::get('/requests/software/RD/create', [SoftwareRDRequestController::class, 'createRegister'])->name('requests.software_register_create');
    Route::post('/requests/software/RD/store', [SoftwareRDRequestController::class, 'storeRegister'])->name('requests.software_register_store');
    Route::get('/requests/software/RD/return', [SoftwareRDRequestController::class, 'createDispose'])->name('requests.software_return_create');
    Route::post('/requests/software/RD/return-store', [SoftwareRDRequestController::class, 'storeDispose'])->name('requests.software_return_store');
    Route::delete('/requests/software/RD/{id}', [SoftwareRDRequestController::class, 'destroy'])->name('requests.software_rd_destroy');
    Route::patch('/requests/software/RD/{id}/hide', [SoftwareRDRequestController::class, 'hideRequest'])->name('requests.software_rd_hide');

    // --- 管理者専用機能 ---
    Route::prefix('admin')->name('admin.')->middleware('admin')->group(function () {
        
        // --- ダッシュボード系 ---
        Route::prefix('dashboard')->group(function () {
            Route::get('/', fn() => Inertia::render('Admin/Dashboard'))->name('dashboard');
            
            Route::name('dashboard.')->group(function () {
                Route::get('/index', fn() => Inertia::render('Admin/Dashboard'))->name('index');
                Route::get('/management', fn() => Inertia::render('Admin/Dashboard_management'))->name('management');
                Route::get('/request', fn() => Inertia::render('Admin/Dashboard_request'))->name('request');
            });
        });

        // 1. ソフトウェア関連
        Route::get('softwares', [SoftwareController::class, 'index'])->name('softwares.index');
        Route::get('softwares/create', [SoftwareController::class, 'create'])->name('softwares.create');
        Route::get('softwares/license', [SoftwareController::class, 'showLicense'])->name('softwares.license');
        Route::post('softwares', [SoftwareController::class, 'store'])->name('softwares.store');
        Route::post('softwares/import', [SoftwareController::class, 'import'])->name('softwares.import');
        Route::get('softwares/export', [SoftwareController::class, 'export'])->name('softwares.export');
        
        Route::get('softwares/{software}/edit', [SoftwareController::class, 'edit'])->name('softwares.edit');
        Route::put('softwares/{software}', [SoftwareController::class, 'update'])->name('softwares.update');
        Route::delete('softwares/{software}', [SoftwareController::class, 'destroy'])->name('softwares.destroy');
        Route::get('softwares/{software}/show', [SoftwareController::class, 'show'])->name('softwares.show');

        Route::get('software-management', [AdminSoftwareRequestController::class, 'index'])->name('software-management');
        
        // ソフトウェア配布・返却申請管理の履歴ページ
        Route::get('software-management/history', [HistoryController::class, 'softwareManagementHistory'])->name('software-management.history');

        Route::prefix('software-requests')->name('software-requests.')->group(function () {
            Route::get('/', [AdminSoftwareRequestController::class, 'index'])->name('index');
            Route::patch('/{request}/update-to-processing', [AdminSoftwareRequestController::class, 'updateToProcessing'])->name('update-to-processing');
            Route::get('/{request}/detail', [AdminSoftwareRequestController::class, 'detail'])->name('detail');
            Route::patch('/{request}/approve', [AdminSoftwareRequestController::class, 'approve'])->name('approve');
            Route::patch('/{request}/approve-return', [AdminSoftwareRequestController::class, 'approveReturn'])->name('approve-return');
            Route::patch('/{request}/hide', [AdminSoftwareRequestController::class, 'hide'])->name('hide');
            Route::delete('/{request}', [AdminSoftwareRequestController::class, 'destroy'])->name('destroy');
        });

        // 管理者用：ソフトウェア登録・滅却申請管理
        Route::prefix('software-rd-requests')->name('software-rd-requests.')->group(function () {
            Route::get('/', [AdminSoftwareRdRequestController::class, 'index'])->name('index');
            // ソフトウェア登録・滅却申請管理の履歴ページ
            Route::get('/history', [HistoryController::class, 'softwareRdRequestsHistory'])->name('history');
            Route::patch('/{request}/update-to-processing', [AdminSoftwareRdRequestController::class, 'updateToProcessing'])->name('update-to-processing');
            Route::get('/{request}/detail', [AdminSoftwareRdRequestController::class, 'detail'])->name('detail');
            Route::patch('/{request}/approve-register', [AdminSoftwareRdRequestController::class, 'approveRegister'])->name('approve-register');
            Route::patch('/{request}/approve-dispose', [AdminSoftwareRdRequestController::class, 'approveDispose'])->name('approve-dispose');
            Route::delete('/{request}', [AdminSoftwareRdRequestController::class, 'destroy'])->name('destroy');
        });

        // 2. ハードウェア管理
        Route::get('hardwares/top', [HardwareController::class, 'top'])->name('hardwares.top');
        foreach (['pc', 'smartdevice', 'server', 'network'] as $cat) {
            Route::prefix("hardwares/{$cat}")->name("hardwares.{$cat}.")->group(function () {
                Route::get('/', [HardwareController::class, 'index'])->name('index');
                Route::get('/create', [HardwareController::class, 'create'])->name('create');
                Route::get('/{hardwareId}/edit', [HardwareController::class, 'edit'])->name('edit');
            });
        }

        Route::prefix('hardwares-action')->name('hardwares.')->group(function () {
            Route::post('/', [HardwareController::class, 'store'])->name('store');
            Route::post('/import', [HardwareController::class, 'import'])->name('import');
            Route::get('/export', [HardwareController::class, 'export'])->name('export');
            Route::put('/{hardware}', [HardwareController::class, 'update'])->name('update');
            Route::delete('/{hardware}', [HardwareController::class, 'destroy'])->name('destroy');
        });
        
        // 3. ネットワーク管理（台帳用）
        Route::prefix('network')->name('network.')->controller(NetworkDeviceController::class)->group(function () {
            Route::get('/{category?}', 'index')->name('index');
            Route::post('/', 'store')->name('store');
            Route::patch('/{id}', 'update')->name('update');
            Route::delete('/{id}', 'destroy')->name('destroy');
            Route::post('/import', 'import')->name('import');
            Route::get('/export/{category}', 'export')->name('export');
        });

        // 3-2. ネットワーク申請の管理者承認ページ関連グループ
        Route::prefix('network-requests')->name('network-requests.')->controller(NetworkApprovalController::class)->group(function () {
            Route::get('/', 'index')->name('index');
            // ネットワーク申請承認一覧の履歴ページ（2パターンのエイリアスを追加してエラーを防止）
            Route::get('/history', [HistoryController::class, 'networkApprovalHistory'])->name('history');
            Route::get('/histories', [HistoryController::class, 'networkApprovalHistory'])->name('histories');
            
            Route::patch('/{id}/process', 'updateToProcessing')->name('process');
            Route::patch('/{id}/ip-select', 'updateIpSelection')->name('ip-select');
            Route::patch('/{id}/complete', 'completeRegistration')->name('complete');
            Route::delete('/{id}', 'destroy')->name('destroy');
        });

        // 4. その他リソース
        Route::resources([
            'assets' => AssetController::class,
            'users' => UserController::class,
            'licenses' => LicenseController::class,
        ]);

        // 5. ハードウェア配布・返却管理
        Route::prefix('distributions')->name('distributions.')->group(function () {
            Route::get('/', function () {
                return redirect()->route('admin.distributions.top');
            });

            // トップ画面（HardwareDistributionTopController）
            Route::get('/top', [HardwareDistributionTopController::class, 'top'])->name('top');

            // PC・スマートデバイス一覧（PcSmartdeviceDistributionController）
            Route::get('/pc-smartdevice', [PcSmartdeviceDistributionController::class, 'index'])->name('pc-smartdevice.index');
            
            // PC・スマートデバイスの個別編集画面（ルートを /pc-smartdevice/{id}/edit に変更）
            Route::get('/pc-smartdevice/{id}/edit', [PcSmartdeviceDistributionController::class, 'edit'])->name('pc-smartdevice.edit');

            // PC・スマートデバイス更新用のルート名（Ziggyエラー回避用）
            Route::put('/pc-smartdevice/{assignment}', [PcSmartdeviceDistributionController::class, 'update'])->name('pc-smartdevice.update');
            
            // PC／スマートデバイス配布・返却申請管理の履歴ページ
            Route::get('/pc-smartdevice/history', [HistoryController::class, 'pcSmartdeviceHistory'])->name('pc-smartdevice.history');
            
            // 配布グループ内のエクスポート
            Route::get('/pc-smartdevice/export', [HistoryController::class, 'exportPcSmartdeviceCsv'])->name('pc-smartdevice.export');

            // --- サーバー・NW 登録・撤去 RD管理（ServerRdController） ---
            Route::get('/server-nw/detail-index', [ServerRdController::class, 'detailIndex'])->name('server-nw.detail-index');
            Route::get('/server-nw/detail-index/history', [HistoryController::class, 'serverNwDetailHistory'])->name('detail-index.history');
            Route::get('/server-nw/detail-index/{id}/edit', [ServerRdController::class, 'edit'])->name('server-nw.detail-index.edit');
            Route::patch('/server-nw/detail-index/{id}', [ServerRdController::class, 'update'])->name('server-nw.detail-index.update');
            Route::delete('/server-nw/detail-index/{id}', [ServerRdController::class, 'destroy'])->name('server-nw.detail-index.destroy');
            Route::patch('/server-nw/{id}/register', [ServerRdController::class, 'register'])->name('server-nw.register');
            Route::patch('/server-nw/{id}/complete-rd', [ServerRdController::class, 'complete'])->name('server-nw.complete-rd');
            Route::patch('/server-nw/{id}/dispose-server', [ServerRdController::class, 'disposeServer'])->name('server-nw.dispose-server');

            // --- サーバー・NW 配布・アサイン管理（ServerNwDistributionController） ---
            Route::get('/server-nw', [ServerNwDistributionController::class, 'index'])->name('server-nw.index');
            Route::get('/server-nw/history', [HistoryController::class, 'serverNwHistory'])->name('server-nw.history');
            Route::get('/server-nw/export', [HistoryController::class, 'exportServerNwCsv'])->name('server-nw.export');

            Route::get('/server-nw/{id}/edit', [ServerNwDistributionController::class, 'editServerNw'])->name('server-nw.edit');
            Route::patch('/server-nw/{id}', [ServerNwDistributionController::class, 'updateServerNw'])->name('server-nw.update');
            Route::delete('/server-nw/{id}', [ServerNwDistributionController::class, 'destroy'])->name('server-nw.destroy');
            
            Route::get('/server-nw/{id}/assign', [ServerNwDistributionController::class, 'showAssignForm'])->name('server-nw.assign');
            Route::patch('/server-nw/{id}/assign', [ServerNwDistributionController::class, 'processAssignment'])->name('server-nw.process-assignment');
            
            Route::get('/server-nw/{id}/process', [ServerNwDistributionController::class, 'showAssignForm'])->name('server-nw.process');

            Route::patch('/server-nw/{id}/process-server-nw', [ServerNwDistributionController::class, 'processServerNw'])->name('server-nw.process-server-nw');
            
            Route::get('/server-nw/{id}/process-status', [ServerNwDistributionController::class, 'prepare'])->name('server-nw.process-status.get');
            Route::patch('/server-nw/{id}/process-status', [ServerNwDistributionController::class, 'prepare'])->name('server-nw.process-status');
            
            // サーバー・NW 配布・アサイン管理側の完了処理
            Route::patch('/server-nw/{id}/complete', [ServerNwDistributionController::class, 'completeServerNw'])->name('server-nw.complete'); 

            // ライフサイクル関連
            Route::patch('/server-nw/{id}/register-server', [HardwareLifecycleController::class, 'registerServer'])->name('server-nw.register');
            Route::patch('/server-nw/{id}/complete-removal', [HardwareLifecycleController::class, 'completeRemoval'])->name('server-nw.complete-removal');
            Route::patch('/server-nw/{id}/complete-disposal', [ServerNwDistributionController::class, 'completeDisposal'])->name('server-nw.complete-disposal');

            // --- PC・スマートデバイス向けなどの個別アクション処理 ---
            Route::patch('/{id}/complete', [PcSmartdeviceDistributionController::class, 'complete'])->name('complete');
            Route::patch('/{assignment}/status', [PcSmartdeviceDistributionController::class, 'updateStatus'])->name('updateStatus');
            
            Route::delete('/{assignment}', [PcSmartdeviceDistributionController::class, 'destroy'])->name('destroy');

            Route::patch('/{id}/approve', [PcSmartdeviceDistributionController::class, 'approveReturn'])->name('approve');
            Route::patch('/{id}/complete-return', [PcSmartdeviceDistributionController::class, 'completeReturn'])->name('completeReturn');
            Route::delete('/{id}/finalize', [PcSmartdeviceDistributionController::class, 'finalizeReturn'])->name('finalize');
        });
        
        // --- 各履歴画面のCSVエクスポート用ルート ---
        Route::get('/histories/network/export', [HistoryController::class, 'exportNetworkApprovalCsv'])
            ->name('histories.network.export');

        Route::get('/histories/software/export', [HistoryController::class, 'exportSoftwareManagementCsv'])
            ->name('histories.software.export');

        Route::get('/histories/software-rd/export', [HistoryController::class, 'exportSoftwareRdRequestsCsv'])
            ->name('histories.software-rd.export');

        Route::get('/histories/server-nw-detail/export', [HistoryController::class, 'exportServerNwDetailCsv'])
            ->name('histories.server-nw-detail.export');

        Route::get('/histories/pc-smartdevice/export', [HistoryController::class, 'exportPcSmartdeviceCsv'])
            ->name('histories.pc-smartdevice.export');

        Route::get('/histories/pc-smartdevice', [HistoryController::class, 'pcSmartdeviceHistory'])
            ->name('histories.pcSmartdevice');

        Route::get('/histories/server-nw/export', [HistoryController::class, 'exportServerNwCsv'])
            ->name('histories.server-nw.export');

        Route::get('/histories/server-nw', [HistoryController::class, 'serverNwHistory'])
            ->name('histories.server-nw');

        // 6. 管理者サイドのハードウェア返却処理
        Route::get('/requests/return-create', [UserHardwareRequestController::class, 'returnCreate'])->name('requests.return_create');
        Route::post('/requests/return-store', [UserHardwareRequestController::class, 'returnStore'])->name('requests.return_store');
    });
});

require __DIR__.'/auth.php';