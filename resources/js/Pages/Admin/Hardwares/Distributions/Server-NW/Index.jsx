import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ auth, serverNws = [], title }) {
    const [activeTab, setActiveTab] = useState('設置');
    const [searchQuery, setSearchQuery] = useState('');

    // 撤去申請用の詳細確認・内容消去モーダルの状態管理
    const [selectedRemovalItem, setSelectedRemovalItem] = useState(null);
    const [isRemovalModalOpen, setIsRemovalModalOpen] = useState(false);

    // ステータスを「申請受領待ち」から「対応中」へ進める処理（設置用）
    const handleStartProcessing = (id) => {
        if (confirm('ステータスを「対応中」に変更し、資産台帳への仮登録を行いますか？')) {
            router.patch(route('admin.distributions.server-nw.process-status', id), {}, {
                preserveScroll: true,
            });
        }
    };

    // 「対応中」のレコードをその場で完了（ステータス更新＆非表示）にする処理
    const handleComplete = (id) => {
        if (confirm('対応を完了し、一覧から非表示にしますか？')) {
            router.patch(route('admin.distributions.server-nw.complete', id), {}, {
                preserveScroll: true,
            });
        }
    };

    // 撤去申請のクリック時に詳細情報を表示するモーダルを開く
    const handleOpenRemovalModal = (item) => {
        setSelectedRemovalItem(item);
        setIsRemovalModalOpen(true);
    };

    // 撤去申請のデータを消去・クリアする処理（バックエンドの処理内容を維持）
    const handleExecuteRemovalClear = (id) => {
        if (confirm('この撤去申請の対象機器情報を消去（クリア）し、完了扱いにしますか？')) {
            router.patch(route('admin.distributions.server-nw.complete', id), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsRemovalModalOpen(false);
                    setSelectedRemovalItem(null);
                }
            });
        }
    };

    // 各タブごとの全データ件数を事前に算出（検索キーワードの影響を受けないようにするため）
    const installationCount = serverNws.filter(item => {
        const applicantData = item.applicant_info || item.applicant_data || {};
        const typeStr = String(item.request_type || item.type || applicantData.request_type || '');
        const isRemoval = typeStr.includes('撤去') || typeStr.includes('removal');
        return !isRemoval;
    }).length;

    const removalCount = serverNws.filter(item => {
        const applicantData = item.applicant_info || item.applicant_data || {};
        const typeStr = String(item.request_type || item.type || applicantData.request_type || '');
        const isRemoval = typeStr.includes('撤去') || typeStr.includes('removal');
        return isRemoval;
    }).length;

    // タブ（設置／撤去）および検索クエリによるフィルタリング
    const filteredServerNws = serverNws.filter(item => {
        const applicantData = item.applicant_info || item.applicant_data || {};
        const typeStr = String(item.request_type || item.type || applicantData.request_type || '');
        const isRemoval = typeStr.includes('撤去') || typeStr.includes('removal');
        return activeTab === '撤去' ? isRemoval : !isRemoval;
    }).filter(item => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        const applicantData = item.applicant_info || item.applicant_data || {};
        const userName = String(item.user?.name || applicantData.user_name || '').toLowerCase();
        const empNum = String(item.employee_number || item.user?.employee_number || applicantData.employee_number || '').toLowerCase();
        const mgmtNum = String(item.hardware?.management_number || applicantData.management_number || '').toLowerCase();
        const hwName = String(item.hardware?.product_name || item.hardware?.server_name || applicantData.product_name || '').toLowerCase();
        
        return userName.includes(query) || empNum.includes(query) || mgmtNum.includes(query) || hwName.includes(query);
    });

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={title || "サーバー／ネットワーク機器 設置・撤去申請管理"} />
            
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* 上部ナビゲーション・履歴/CSV出力ボタン */}
                    <div className="mb-6 flex justify-between items-center">
                        <Link 
                            href={route('admin.distributions.top')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                        >
                            ← 配布管理トップへ戻る
                        </Link>
                        
                        <div className="flex items-center gap-3">
                            <Link 
                                href={route('admin.distributions.server-nw.history')} 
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
                        <h1 className="text-2xl font-bold text-gray-800">サーバー／ネットワーク機器 設置・撤去申請管理</h1>
                        
                        {/* 検索バー */}
                        <div>
                            <input 
                                type="text"
                                placeholder="社員番号、氏名、管理番号で検索..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border border-gray-300 rounded px-3 py-1.5 text-sm w-72 bg-white"
                            />
                        </div>
                    </div>

                    {/* タブ切り替え */}
                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('設置')}
                            className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === '設置'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            設置申請一覧 ({installationCount})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('撤去')}
                            className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === '撤去'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            撤去申請一覧 ({removalCount})
                        </button>
                    </div>

                    {/* テーブル表示 */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3">申請ID</th>
                                        <th className="px-4 py-3">申請種別</th>
                                        <th className="px-4 py-3">社員番号</th>
                                        <th className="px-4 py-3">申請者</th>
                                        <th className="px-4 py-3">管理番号</th>
                                        <th className="px-4 py-3">対象機器</th>
                                        <th className="px-4 py-3">設置場所</th>
                                        <th className="px-4 py-3">ステータス</th>
                                        <th className="px-4 py-3">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredServerNws.length > 0 ? (
                                        filteredServerNws.map(item => {
                                            const applicantData = item.applicant_info || item.applicant_data || {};
                                            const employeeNumber = item.employee_number || item.user?.employee_number || applicantData.employee_number || '-';
                                            const userName = item.user?.name || applicantData.user_name || '-';
                                            const managementNumber = item.hardware?.management_number || applicantData.management_number || '-';
                                            const hardwareName = item.hardware?.product_name || item.hardware?.server_name || applicantData.product_name || '-';
                                            const location = item.location || applicantData.location || '-';
                                            const requestType = item.request_type || item.type || applicantData.request_type || '申請';

                                            const isPending = item.status === 'pending' || item.status_label === '申請受領待ち';
                                            const isProcessing = item.status === 'processing' || item.status_label === '対応中';
                                            const isReturnPending = activeTab === '撤去' || item.is_removal || (item.status === 'return_pending' || item.status_label === '撤去申請中' || item.status_label === '返却申請中');

                                            return (
                                                <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3">{item.id}</td>
                                                    <td className="px-4 py-3 font-medium">{requestType}</td>
                                                    <td className="px-4 py-3">{employeeNumber}</td>
                                                    <td className="px-4 py-3">{userName}</td>
                                                    <td className="px-4 py-3 font-semibold text-gray-800">{managementNumber}</td>
                                                    <td className="px-4 py-3">{hardwareName}</td>
                                                    <td className="px-4 py-3">{location}</td>
                                                    <td className="px-4 py-3">
                                                        {/* ステータスに応じたアクション制御 */}
                                                        {isPending && activeTab !== '撤去' ? (
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    handleStartProcessing(item.id);
                                                                }}
                                                                className="px-3 py-1.5 rounded text-xs font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 inline-flex items-center gap-1 transition-colors cursor-pointer shadow-sm border border-amber-300"
                                                                title="クリックして「対応中」に変更します"
                                                            >
                                                                <span>申請受領待ち</span>
                                                            </button>
                                                        ) : isProcessing && activeTab !== '撤去' ? (
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    handleComplete(item.id);
                                                                }}
                                                                className="px-3 py-1.5 rounded text-xs font-bold bg-blue-100 text-blue-800 hover:bg-blue-200 inline-flex items-center gap-1 transition-colors cursor-pointer shadow-sm border border-blue-300"
                                                                title="クリックして対応を完了し、一覧から非表示にします"
                                                            >
                                                                <span>対応中 (クリックして割当・完了)</span>
                                                            </button>
                                                        ) : isReturnPending || activeTab === '撤去' ? (
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    handleOpenRemovalModal(item);
                                                                }}
                                                                className="px-3 py-1.5 rounded text-xs font-bold bg-orange-100 text-orange-800 hover:bg-orange-200 inline-flex items-center gap-1 transition-colors cursor-pointer shadow-sm border border-orange-300"
                                                                title="クリックして撤去情報の確認・消去を行います"
                                                            >
                                                                <span>{item.status_label || '撤去申請中'}</span>
                                                            </button>
                                                        ) : (
                                                            <span className="px-2.5 py-1 rounded text-xs font-bold bg-gray-100 text-gray-800">
                                                                {item.status_label}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 flex items-center gap-2">
                                                        <Link
                                                            href={route('admin.distributions.server-nw.edit', item.id)}
                                                            className="text-indigo-600 hover:text-indigo-900 font-medium text-xs bg-indigo-50 px-3 py-1.5 rounded border border-indigo-200"
                                                        >
                                                            編集
                                                        </Link>
                                                        <Link
                                                            href={route('admin.distributions.destroy', item.id)}
                                                            method="delete"
                                                            as="button"
                                                            className="text-red-600 hover:text-red-900 font-medium text-xs bg-red-50 px-3 py-1.5 rounded border border-red-200"
                                                            onClick={(e) => {
                                                                if (!confirm('本当にこの申請を取り消し（削除）しますか？')) {
                                                                    e.preventDefault();
                                                                }
                                                            }}
                                                        >
                                                            取り消し
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className="text-center py-6 text-gray-500">
                                                該当する申請データはありません。
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* 撤去申請内容の確認・消去モーダル */}
            {isRemovalModalOpen && selectedRemovalItem && (() => {
                const appData = selectedRemovalItem.applicant_info || selectedRemovalItem.applicant_data || {};
                const mgmtNum = selectedRemovalItem.hardware?.management_number || appData.management_number || '-';
                const prodName = selectedRemovalItem.hardware?.product_name || selectedRemovalItem.hardware?.server_name || appData.product_name || '-';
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