import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ auth, distributions, availableIps = [], availableHardwares = [], pageTitle }) {
    const [activeTab, setActiveTab] = useState('申請');
    
    const [selectedDistributionId, setSelectedDistributionId] = useState(null);
    const [selectedIpId, setSelectedIpId] = useState('');
    const [selectedHardwareId, setSelectedHardwareId] = useState('');
    const [selectedTargetTable, setSelectedTargetTable] = useState('server');
    const [currentDistributionItem, setCurrentDistributionItem] = useState(null);

    const openProcessingModal = (item) => {
        setSelectedDistributionId(item.id);
        setSelectedIpId(item.ip_id || '');
        setSelectedHardwareId(item.hardware_id || '');
        setCurrentDistributionItem(item);

        const categoryStr = String(item.category || '').toLowerCase();
        
        let targetTable = 'server';
        if (categoryStr.includes('firewall') || categoryStr.includes('ファイアウォール')) {
            targetTable = 'firewall';
        } else if (categoryStr.includes('network') || categoryStr.includes('ネットワーク') || categoryStr.includes('router') || categoryStr.includes('スイッチ')) {
            targetTable = 'network';
        } else if (categoryStr.includes('server') || categoryStr.includes('サーバー')) {
            targetTable = 'server';
        }

        if (item.assigned_table && item.status !== '申請受領待ち' && item.status !== 'pending') {
            targetTable = item.assigned_table;
        }

        setSelectedTargetTable(targetTable);
    };

    const handleAssignIpAndProcess = (e) => {
        e.preventDefault();
        if (!selectedHardwareId) {
            alert('対象機器を選択してください。');
            return;
        }
        if (!selectedIpId) {
            alert('紐付けるIPアドレスを選択してください。');
            return;
        }

        router.patch(route('admin.distributions.server-nw.process', selectedDistributionId), {
            status: '作業完了',
            ip_id: selectedIpId,
            hardware_id: selectedHardwareId, 
            target_table: selectedTargetTable,
        }, {
            onSuccess: () => {
                setSelectedDistributionId(null);
                setCurrentDistributionItem(null);
            }
        });
    };

    const updateStatusOnly = (id, status) => {
        if (status === '取り消し' || status === '削除') {
            if (confirm('この申請レコードを削除しますか？')) {
                router.delete(route('admin.distributions.destroy', id));
            }
            return;
        }

        if (confirm(`ステータスを「${status}」に変更しますか？`)) {
            router.put(route('admin.distributions.update', id), { status });
        }
    };

    const handleCompleteRemoval = (id) => {
        if (confirm('この撤去申請を受領し、対象機器および紐づくIPアドレスの情報をリセットしますか？')) {
            router.patch(route('admin.distributions.server-nw.complete-removal', id));
        }
    };

    // ★ 修正：撤去判定を厳密化し、通常の設置申請が混ざらないように修正
    const filteredDistributions = distributions?.data 
        ? distributions.data.filter(item => {
            const isRemoval = Boolean(item.is_removal) || 
                              String(item.type || '') === '撤去' || 
                              String(item.request_type || '') === '撤去' ||
                              String(item.status_label || '').includes('撤去申請') || 
                              String(item.status || '') === 'removal';
             return activeTab === '撤去' ? isRemoval : !isRemoval;
        })
        : [];

    const filteredIps = availableIps.filter(ip => {
        if (!ip.category) return true;
        return String(ip.category).toLowerCase() === String(selectedTargetTable).toLowerCase();
    });

    const isServerRequest = () => {
        const categoryStr = String(currentDistributionItem?.category || '').toLowerCase();
        const typeStr = String(currentDistributionItem?.type || '').toLowerCase();
        return categoryStr.includes('server') || categoryStr.includes('サーバー') || typeStr.includes('server') || typeStr.includes('サーバー');
    };

    const filteredHardwares = availableHardwares.filter(hw => {
        const hwCategory = String(hw.category || hw.type || hw.table_type || '').toLowerCase();
        const productName = String(hw.product_name || hw.server_name || hw.device_name || hw.name || '').toLowerCase();
        const hwStatus = String(hw.status || hw.install_status || '').toLowerCase();

        if (hwStatus.includes('設置済') || hwStatus.includes('稼働') || hwStatus.includes('使用中') || hwStatus.includes('運用中')) {
            return false;
        }

        if (productName.includes('pc') || productName.includes('ノート') || productName.includes('ipad') || productName.includes('iphone') || productName.includes('タブレット') || hwCategory.includes('pc') || hwCategory.includes('smartdevice')) {
            return false;
        }

        const serverCheck = hwCategory.includes('server') || hwCategory.includes('サーバー') || productName.includes('server') || productName.includes('サーバー');
        const firewallCheck = hwCategory.includes('firewall') || hwCategory.includes('ファイアウォール');
        const networkCheck = firewallCheck || hwCategory.includes('network') || hwCategory.includes('ネットワーク') || hwCategory.includes('router') || hwCategory.includes('ルーター') || hwCategory.includes('switch') || hwCategory.includes('スイッチ') || hwCategory.includes('hub') || hwCategory.includes('ハブ') || productName.includes('rtx') || productName.includes('sw') || productName.includes('catalyst');

        if (selectedTargetTable === 'firewall') {
            return firewallCheck;
        } else if (isServerRequest()) {
            return serverCheck || (!networkCheck);
        } else {
            return networkCheck || (!serverCheck);
        }
    });

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="サーバー／ネットワーク機器 設置・撤去申請一覧"/>
            
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6 flex justify-between items-center">
                        <Link 
                            href={route('admin.distributions.top')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                        >
                            ← 配布・返却管理トップへ戻る
                        </Link>
                    </div>

                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-800">サーバー／ネットワーク機器 設置・撤去申請管理</h1>
                    </div>

                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('申請')}
                            className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === '申請'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            設置申請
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
                            撤去一覧
                        </button>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3">申請種別</th>
                                        <th className="px-4 py-3">社員番号</th>
                                        <th className="px-4 py-3">申請者</th>
                                        <th className="px-4 py-3">区分</th>
                                        <th className="px-4 py-3">管理番号</th>
                                        <th className="px-4 py-3">対象機器</th>
                                        <th className="px-4 py-3">設置場所</th>
                                        <th className="px-4 py-3">ステータス</th>
                                        <th className="px-4 py-3">割当IP / 台帳</th>
                                        <th className="px-4 py-3">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDistributions.length > 0 ? (
                                        filteredDistributions.map(item => {
                                            const statusLabel = String(item.status_label || item.status || '申請受領待ち');
                                            const isWorkingCompleted = statusLabel.includes('作業完了') || item.status === 'completed';
                                            const isProcessing = statusLabel.includes('対応中') || item.status === 'processing';
                                            const isCompleted = statusLabel.includes('完了') || 
                                                    statusLabel.includes('受領済み') || 
                                                    statusLabel.includes('受付済') || 
                                                    statusLabel.includes('対応終了') || 
                                                    (statusLabel.includes('受領') && !statusLabel.includes('待ち')) || 
                                                    item.status === 'completed';

                                            const isRemovalTab = activeTab === '撤去';

                                            const managementNumber = item.hardware?.management_number 
                                                || item.management_number 
                                                || (item.hardware_id ? availableHardwares.find(h => String(h.id) === String(item.hardware_id))?.management_number : null)
                                                || '-';

                                            const hardwareName = item.hardware?.product_name 
                                                || item.hardware?.server_name 
                                                || item.hardware?.name
                                                || (item.hardware_id ? availableHardwares.find(h => String(h.id) === String(item.hardware_id))?.product_name : null)
                                                || item.server_name 
                                                || '-';

                                            return (
                                                <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium">{item.type || item.request_type || '申請'}</td>
                                                    <td className="px-4 py-3">{item.employee_number || '-'}</td>
                                                    <td className="px-4 py-3">{item.user?.name || '-'}</td>
                                                    <td className="px-4 py-3">{item.category || '-'}</td>
                                                    <td className="px-4 py-3 font-semibold text-gray-800">{managementNumber}</td>
                                                    <td className="px-4 py-3">{hardwareName}</td>
                                                    <td className="px-4 py-3">{item.location || '-'}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                            isCompleted
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : isWorkingCompleted
                                                                ? 'bg-green-100 text-green-800'
                                                                : isProcessing
                                                                ? 'bg-yellow-100 text-yellow-800'
                                                                : 'bg-indigo-100 text-indigo-800'
                                                        }`}>
                                                            {statusLabel}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-gray-600">
                                                        {item.ip_address ? `${item.ip_address} (${item.assigned_table || '管理台帳'})` : '未割当'}
                                                    </td>
                                                    <td className="px-4 py-3 flex gap-2">
                                                        {isRemovalTab ? (
                                                            isCompleted ? (
                                                                <button 
                                                                    onClick={() => updateStatusOnly(item.id, '削除')}
                                                                    className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700"
                                                                >
                                                                    レコード削除
                                                                </button>
                                                            ) : (
                                                                <>
                                                                    <button 
                                                                        onClick={() => handleCompleteRemoval(item.id)}
                                                                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                                                                    >
                                                                        申請受領
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => updateStatusOnly(item.id, '取り消し')}
                                                                        className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                                                                    >
                                                                        キャンセル
                                                                    </button>
                                                                </>
                                                            )
                                                        ) : (
                                                            isCompleted ? (
                                                                <button 
                                                                    onClick={() => updateStatusOnly(item.id, '削除')}
                                                                    className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700"
                                                                >
                                                                    完了・レコード削除
                                                                </button>
                                                            ) : isWorkingCompleted ? (
                                                                <>
                                                                    <button 
                                                                        onClick={() => openProcessingModal(item)}
                                                                        className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
                                                                    >
                                                                        編集
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => updateStatusOnly(item.id, '完了')}
                                                                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700"
                                                                    >
                                                                        完了
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => updateStatusOnly(item.id, '取り消し')}
                                                                        className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                                                                    >
                                                                        取り消し
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <button 
                                                                        onClick={() => openProcessingModal(item)}
                                                                        className="bg-yellow-500 text-white px-3 py-1 rounded text-xs hover:bg-yellow-600"
                                                                    >
                                                                        機器・IPアドレス選択
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => updateStatusOnly(item.id, '取り消し')}
                                                                        className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                                                                    >
                                                                        取り消し
                                                                    </button>
                                                                </>
                                                            )
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="10" className="text-center py-6 text-gray-500">
                                                該当するサーバー・ネットワーク機器のデータはありません。
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {selectedDistributionId && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                        <h3 className="text-lg font-bold mb-4 text-gray-800">機器・IPアドレス選択</h3>
                        <form onSubmit={handleAssignIpAndProcess}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    対象機器を選択 ({isServerRequest() ? 'サーバー' : 'ネットワーク機器'}):
                                </label>
                                <select 
                                    value={selectedHardwareId}
                                    onChange={(e) => setSelectedHardwareId(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white"
                                    required
                                >
                                    <option value="">-- 機器を選択してください --</option>
                                    {filteredHardwares.length > 0 ? (
                                        filteredHardwares.map(hw => (
                                            <option key={hw.id} value={hw.id}>
                                                {hw.product_name || hw.server_name || hw.device_name || hw.name} {hw.management_number ? `(${hw.management_number})` : ''} [{hw.status || '未設定'}]
                                            </option>
                                        ))
                                    ) : (
                                        <option value="" disabled>該当する機器が見つかりません</option>
                                    )}
                                </select>
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">反映先の管理台帳を選択:</label>
                                <select 
                                    value={selectedTargetTable}
                                    onChange={(e) => {
                                        setSelectedTargetTable(e.target.value);
                                        setSelectedIpId(''); 
                                    }}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white"
                                >
                                    <option value="server">サーバー管理台帳 (/admin/hardwares/server)</option>
                                    <option value="network">ネットワーク機器管理台帳 (/admin/hardwares/network)</option>
                                    <option value="firewall">ファイアウォール台帳 (/admin/hardwares/firewall)</option>
                                </select>
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">紐付けるIPアドレス:</label>
                                <select 
                                    value={selectedIpId}
                                    onChange={(e) => setSelectedIpId(e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white"
                                    required
                                >
                                    <option value="">-- IPアドレスを選択してください --</option>
                                    {filteredIps.length > 0 ? (
                                        filteredIps.map(ip => (
                                            <option key={ip.id || ip.ip_address} value={ip.id || ip.ip_address}>
                                                {ip.ip_address} {ip.management_number ? `(${ip.management_number})` : ''}
                                            </option>
                                        ))
                                    ) : (
                                        <option value="" disabled>該当するIPアドレスが見つかりません</option>
                                    )}
                                </select>
                            </div>

                            <div className="flex justify-end gap-2">
                                <button 
                                    type="button" 
                                    onClick={() => setSelectedDistributionId(null)}
                                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400"
                                >
                                    キャンセル
                                </button>
                                <button 
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                                >
                                    設定を保存して作業完了にする
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}