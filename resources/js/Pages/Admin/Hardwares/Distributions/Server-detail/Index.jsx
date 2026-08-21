import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, distributions = { data: [] } }) {
    const assignments = distributions.data || [];
    
    // タブの管理 ('register' または 'dispose' / 設置 or 撤去)
    const [activeTab, setActiveTab] = useState('register');

    // 撤去申請用の詳細確認・内容消去モーダルの状態管理
    const [selectedRemovalItem, setSelectedRemovalItem] = useState(null);
    const [isRemovalModalOpen, setIsRemovalModalOpen] = useState(false);

    const checkIfDispose = (a) => {
        const type = a.request_type || '';
        const status = a.status || '';
        let info = {};
        try {
            info = typeof a.applicant_info === 'string' ? JSON.parse(a.applicant_info) : (a.applicant_info || {});
        } catch (e) {
            info = {};
        }
        return type === '滅却申請' 
            || type === '撤去申請'
            || status === 'return_pending' 
            || status === '滅却申請中' 
            || status === '撤去完了' 
            || status === '滅却完了'
            || info.request_type === '滅却申請'
            || info.request_type === '撤去申請';
    };

    const handleStatusClick = (a) => {
        const rawStatus = String(a.status || '');
        const rawLabel = String(a.status_label || '');
        const isDispose = checkIfDispose(a);

        console.log('Debug Statuses:', { rawStatus, rawLabel, isDispose });

        if (isDispose) {
            if (rawStatus === '滅却完了' || rawStatus === 'completed' || rawStatus === '撤去完了' || rawLabel === '滅却完了' || rawLabel === '完了' || rawLabel === '撤去完了') {
                // DBからは削除せず、すでに完了している旨を伝える（履歴に回るため一覧からは非表示になります）
                return;
            }

            // 撤去モーダルを開く
            setSelectedRemovalItem(a);
            setIsRemovalModalOpen(true);
            return;
        }

        // 申請受領待ち（pending, 0, 未対応 なども許容するように拡張）
        if (
            rawStatus === 'pending' || 
            rawStatus === '申請受領待ち' || 
            rawLabel === '申請受領待ち' || 
            rawStatus === 'unprocessed' ||
            rawStatus === '0'
        ) {
            router.patch(route('admin.distributions.server-nw.register', a.id), {}, {
                preserveState: true,
                preserveScroll: true,
                onError: (errors) => {
                    console.error('Patch Error:', errors);
                    alert('処理に失敗しました。');
                }
            });
        } else if (rawStatus === 'processing' || rawStatus === '対応中' || rawLabel === '対応中') {
            if (confirm('この対応中の申請を承認待ち（または完了）の状態へ進めますか？')) {
                console.log('Complete route called with ID:', a.id);
                console.log('Generated URL:', route('admin.distributions.server-nw.complete-rd', a.id));
                
                router.patch(route('admin.distributions.server-nw.complete-rd', a.id), {}, {
                    preserveState: true,
                    preserveScroll: true,
                    onSuccess: () => console.log('Successfully completed!'),
                    onError: (errors) => console.error('Completed error:', errors),
                });
            }
        } else if (rawStatus === 'approval_pending' || rawStatus === '承認待ち' || rawLabel === '承認待ち') {
            router.patch(route('admin.distributions.server-nw.complete-rd', a.id), {}, {
                preserveState: true,
                preserveScroll: true,
            });
        } else if (rawStatus === 'completed' || rawStatus === '完了' || rawLabel === '完了' || rawStatus === '対応完了') {
            // 既に完了しているため何もしない（フィルタにより一覧から非表示になり履歴に回ります）
            return;
        } else {
            // 万が一どの条件にも引っかからなかった場合にアラートで気づけるようにする
            alert(`予期しないステータスです: status="${rawStatus}", label="${rawLabel}"`);
        }
    };

    // 撤去申請のデータを消去・クリアする処理
    const handleExecuteRemovalClear = (id) => {
        if (confirm('この撤去申請の対象機器情報を消去（クリア）し、完了扱いにしますか？')) {
            router.patch(route('admin.distributions.server-nw.dispose-server', id), {}, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    setIsRemovalModalOpen(false);
                    setSelectedRemovalItem(null);
                }
            });
        }
    };

    const handleDelete = (id) => {
        if (confirm('本当にこの申請レコードを削除（取り消し）しますか？')) {
            router.delete(route('admin.distributions.server-nw.detail-index.destroy', id), {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

    // タブによるフィルタリングおよび件数算出（完了済み・完了系ステータスを一覧から除外）
    const registerAssignments = assignments.filter((a) => {
        if (checkIfDispose(a)) return false;
        const status = String(a.status || '');
        const label = String(a.status_label || '');
        if (status === 'completed' || status === '完了' || status === '対応完了' || label === '完了') {
            return false;
        }
        return true;
    });

    const disposeAssignments = assignments.filter((a) => {
        if (!checkIfDispose(a)) return false;
        const status = String(a.status || '');
        const label = String(a.status_label || '');
        if (status === '撤去完了' || status === '滅却完了' || status === 'completed' || label === '完了' || label === '撤去完了' || label === '滅却完了') {
            return false;
        }
        return true;
    });

    const currentAssignments = activeTab === 'register' ? registerAssignments : disposeAssignments;

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="SV/NW登録・滅却申請管理" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                {/* 上部ナビゲーション・ボタン類 */}
                <div className="mb-6 flex justify-between items-center">
                    <Link 
                        href={route('admin.dashboard.management')} 
                        className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                    >
                        管理者の管理項目へ戻る
                    </Link>

                    <div className="flex items-center gap-3">
                        <Link 
                            href={route('admin.distributions.detail-index.history')} 
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm flex items-center gap-2"
                        >
                            📋 履歴一覧へ
                        </Link>
                        
                        <a 
                            href={route('admin.distributions.server-nw.export')} 
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2"
                        >
                            📥 CSVエクスポート
                        </a>
                    </div>
                </div>

                <div className="mb-6 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">サーバー・ネットワーク機器 登録・滅却申請管理</h1>
                </div>

                {/* タブ切り替え */}
                <div className="flex border-b border-gray-200 mb-6">
                    <button
                        type="button"
                        onClick={() => setActiveTab('register')}
                        className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'register'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        登録申請 ({registerAssignments.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('dispose')}
                        className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                            activeTab === 'dispose'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        滅却申請 ({disposeAssignments.length})
                    </button>
                </div>

                {/* テーブル表示 */}
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
                            <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                                <tr>
                                    <th className="px-4 py-3">{activeTab === 'register' ? '予定管理番号' : '管理番号'}</th>
                                    <th className="px-4 py-3">緊急度</th>
                                    <th className="px-4 py-3">メーカー</th>
                                    <th className="px-4 py-3">製品名</th>
                                    <th className="px-4 py-3">モデル</th>
                                    <th className="px-4 py-3">シリアル番号</th>
                                    <th className="px-4 py-3">保守期限</th>
                                    <th className="px-4 py-3">社員番号</th>
                                    <th className="px-4 py-3">氏名</th>
                                    <th className="px-4 py-3">ステータス（クリックで進行）</th>
                                    <th className="px-4 py-3">操作</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentAssignments.map((a) => {
                                    let info = {};
                                    try {
                                        info = typeof a.applicant_info === 'string' ? JSON.parse(a.applicant_info) : (a.applicant_info || {});
                                    } catch (e) {
                                        info = {};
                                    }

                                    const hw = a.hardware || {};
                                    const mgmtNum = activeTab === 'register' 
                                        ? (hw.management_number || a.management_number || '未発番')
                                        : (hw.management_number || a.management_number || info.management_number || '-');
                                    
                                    const urgencyVal = a.urgency || info.urgency || '通常';
                                    const makerVal = hw.manufacturer || a.maker || info.manufacturer || info.maker || '-';
                                    const productNameVal = hw.product_name || a.product_name || info.product_name || '-';
                                    const modelVal = hw.model || a.model || info.model || '-';
                                    const serialVal = hw.serial_no || a.serial_number || info.serial_no || info.serial_number || '-';
                                    
                                    const rawMaint = a.maintenance_deadline || a.maintenance_expiry || hw.maintenance_deadline;
                                    const maintVal = (!rawMaint || rawMaint === '' || rawMaint === '-' || a.status === '滅却完了' || a.status === '撤去完了' || a.status_label === '滅却完了' || a.status_label === '撤去完了') 
                                        ? '-' 
                                        : rawMaint;

                                    const empNum = a.employee_number || info.employee_number || (a.user && a.user.employee_number) || '-';
                                    const userName = a.user_name || (a.user && a.user.name) || info.user_name || '-';
                                    
                                    const rawStatus = a.status || '';
                                    const statusLabel = a.status_label || rawStatus || '未設定';
                                    
                                    let badgeColor = "bg-yellow-100 text-yellow-800";
                                    if (rawStatus === 'processing' || rawStatus === '対応中') badgeColor = "bg-blue-100 text-blue-800";
                                    else if (rawStatus === 'approval_pending' || rawStatus === '承認待ち') badgeColor = "bg-purple-100 text-purple-800";
                                    else if (rawStatus === 'completed' || rawStatus === '完了' || rawStatus === '対応完了') badgeColor = "bg-green-100 text-green-800";
                                    else if (rawStatus === 'return_pending' || rawStatus === '滅却申請中' || rawStatus === '撤去申請中') badgeColor = "bg-orange-100 text-orange-800";
                                    else if (rawStatus === '滅却完了' || rawStatus === '撤去完了') badgeColor = "bg-gray-100 text-gray-800";

                                    return (
                                        <tr key={a.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">
                                                {mgmtNum}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{urgencyVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{makerVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{productNameVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{modelVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{serialVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{maintVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{empNum}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{userName}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                <button
                                                    type="button"
                                                    onClick={() => handleStatusClick(a)}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition hover:opacity-80 shadow-sm border ${badgeColor}`}
                                                    title="クリックして次のステップへ進めます"
                                                >
                                                    {statusLabel}
                                                </button>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                {activeTab === 'register' && a.status !== 'completed' && a.status !== '完了' && a.status !== '撤去完了' && (
                                                    <>
                                                        <Link 
                                                            href={route('admin.distributions.server-nw.detail-index.edit', a.id)}
                                                            className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded border border-indigo-200 text-xs font-medium"
                                                        >
                                                            編集
                                                        </Link>
                                                        <button 
                                                            type="button"
                                                            onClick={() => handleDelete(a.id)} 
                                                            className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1.5 rounded border border-red-200 text-xs font-medium"
                                                        >
                                                            取り消し
                                                        </button>
                                                    </>
                                                )}
                                                {activeTab === 'dispose' && (
                                                    <button 
                                                        type="button"
                                                        onClick={() => handleDelete(a.id)} 
                                                        className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1.5 rounded border border-red-200 text-xs font-medium"
                                                    >
                                                        削除
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {currentAssignments.length === 0 && (
                                    <tr>
                                        <td colSpan="11" className="px-6 py-8 text-center text-sm text-gray-500">
                                            {activeTab === 'register' ? '登録・設置申請データはありません。' : '滅却・撤去申請データはありません。'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* 撤去申請内容の確認・消去モーダル */}
            {isRemovalModalOpen && selectedRemovalItem && (() => {
                let appData = {};
                try {
                    appData = typeof selectedRemovalItem.applicant_info === 'string' 
                        ? JSON.parse(selectedRemovalItem.applicant_info) 
                        : (selectedRemovalItem.applicant_info || {});
                } catch (e) {
                    appData = {};
                }

                const mgmtNum = selectedRemovalItem.hardware?.management_number || appData.management_number || '-';
                const prodName = selectedRemovalItem.hardware?.product_name || appData.product_name || '-';
                const ipAddr = selectedRemovalItem.ip_address || appData.ip_address || '-';
                const loc = selectedRemovalItem.location || appData.location || '-';

                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                        <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 mx-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span>⚠️</span> 撤去申請の確認と内容消去
                            </h3>
                            <p className="text-sm text-gray-600 mb-4">
                                以下の撤去対象機器・ネットワーク情報を確認の上、内容を消去（クリア）してください。
                            </p>

                            <div className="bg-gray-50 rounded p-4 mb-6 space-y-2 text-sm">
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-semibold text-gray-700">管理番号:</span>
                                    <span className="text-gray-900">{mgmtNum}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-semibold text-gray-700">製品名:</span>
                                    <span className="text-gray-900">{prodName}</span>
                                </div>
                                <div className="flex justify-between border-b pb-2">
                                    <span className="font-semibold text-gray-700">IPアドレス:</span>
                                    <span className="text-gray-900">{ipAddr}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-semibold text-gray-700">設置場所:</span>
                                    <span className="text-gray-900">{loc}</span>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsRemovalModalOpen(false)}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded text-sm hover:bg-gray-400 font-medium"
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleExecuteRemovalClear(selectedRemovalItem.id)}
                                    className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 font-medium shadow"
                                >
                                    内容を消去して完了する
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </AuthenticatedLayout>
    );
}