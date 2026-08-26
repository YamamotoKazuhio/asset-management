import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function NetworkRequestIndex({ auth, networkRequests }) {
    // タブ切り替え用のState ('usage' または 'return') 初期値は利用申請
    const [activeTab, setActiveTab] = useState('usage');

    // モーダル制御用のState
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [assignedIp, setAssignedIp] = useState('');
    const [assignedTable, setAssignedTable] = useState('firewall');

   // ステータスの日本語表示およびスタイル定義
    const getStatusInfo = (status) => {
        switch (status) {
            case 'pending':
            case null:
            case undefined:
                return { text: '申請受領待ち', className: 'bg-yellow-100 text-yellow-800' };
            case 'processing':
                return { text: '対応中', className: 'bg-blue-100 text-blue-800' };
            case 'in_progress': // 追加：作業中のマッピング
                return { text: '作業中', className: 'bg-blue-100 text-blue-800' };
            case 'ip_selected':
                return { text: 'IPアドレス選定済み', className: 'bg-indigo-100 text-indigo-800' };
            case 'approved':
                return { text: '承認済み', className: 'bg-blue-100 text-blue-800' };
            case 'completed':
            case 'closed':
                return { text: '完了', className: 'bg-green-100 text-green-800' };
            case 'returned':
                return { text: '返却済み', className: 'bg-gray-100 text-gray-800' };
            case 'return_pending':
                return { text: '返却申請中', className: 'bg-orange-100 text-orange-800' };
            case 'return_waiting':
                return { text: '返却待ち', className: 'bg-orange-100 text-orange-800' };
            case 'rejected':
                return { text: '却下', className: 'bg-red-100 text-red-800' };
            default:
                return { text: status, className: 'bg-gray-100 text-gray-800' };
        }
    };

    // ① 申請受領ボタン押下
    const handleProcess = (id) => {
        if (confirm('この申請を受領しますか？')) {
            router.patch(route('admin.network-requests.process', id));
        }
    };

    // モーダルを開く（IPアドレス選定用）
    const openIpSelectModal = (item) => {
        setSelectedRequest(item);
        setAssignedIp(item.assigned_ip || '');
        const initialTable = item.assigned_table || (item.hardware?.category === 'server' ? 'server' : 'firewall');
        setAssignedTable(initialTable); // 初期値
        setIsModalOpen(true);
    };

    // モーダルでのIPアドレス選定保存
    const handleSaveIpSelection = (e) => {
        e.preventDefault();
        if (!selectedRequest) return;

        router.patch(route('admin.network-requests.ip-select', selectedRequest.id), {
            assigned_ip: assignedIp,
            assigned_table: assignedTable,
        }, {
            onSuccess: () => {
                setIsModalOpen(false);
                setSelectedRequest(null);
            }
        });
    };

    // ③ IPアドレス登録ボタン押下（利用申請用）
    const handleComplete = (id) => {
        if (confirm('IPアドレスを台帳に登録し、処理を完了しますか？')) {
            router.patch(route('admin.network-requests.complete', id));
        }
    };

    // ④ IPアドレス返却ボタン押下（廃止・返却申請用）
    const handleCompleteReturn = (id) => {
        if (confirm('該当するIPアドレスの情報をクリア（返却）し、処理を完了しますか？')) {
            router.patch(route('admin.network-requests.complete', id));
        }
    };

    // 削除ボタン押下
    const handleDelete = (id) => {
        if (confirm('この申請データを削除しますか？')) {
            router.delete(route('admin.network-requests.destroy', id));
        }
    };

    // 判定ロジック: サーバーカテゴリかどうか
    const isServerCategory = selectedRequest?.hardware?.category === 'server';

    // 選択された管理台帳（assignedTable）に応じて、該当する空きIPリストを切り替える
    const availableIps = assignedTable === 'server' 
        ? (selectedRequest?.available_server_ips || selectedRequest?.available_ips || [])
        : (selectedRequest?.available_firewall_ips || selectedRequest?.available_ips || []);

    // タブによるデータのフィルタリング
    const filteredRequests = networkRequests ? networkRequests.filter((item) => {
        if (activeTab === 'return') {
            return item.request_type === 'network_return';
        }
        return item.request_type !== 'network_return'; // 'usage' の場合
    }) : [];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ネットワーク申請管理" />

            <div className="max-w-7xl mx-auto p-6 lg:p-8">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">ネットワーク申請管理</h1>
                
                {/* 戻るボタンおよび履歴へのリンク */}
                <div className="mb-6 flex justify-between items-center">
                    <Link 
                        href={route('admin.dashboard.management')} 
                        className="text-indigo-600 hover:text-indigo-900 underline"
                    >
                        管理者ダッシュボードへ戻る
                    </Link>
                    <Link 
                        href={route('admin.network-requests.histories')} 
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm"
                    >
                        履歴一覧
                    </Link>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                    {/* 利用申請 / 廃止（返却）申請 の切り替えタグ */}
                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('usage')}
                            className={`py-2 px-4 font-medium text-sm border-b-2 transition ${
                                activeTab === 'usage'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            利用申請
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('return')}
                            className={`py-2 px-4 font-medium text-sm border-b-2 transition ${
                                activeTab === 'return'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            廃止（返却）申請
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請種別</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">管理番号</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">対象機器</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ネットワーク環境</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IPアドレス(仮)</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredRequests && filteredRequests.length > 0 ? (
                                    filteredRequests.map((item) => {
                                        const statusInfo = getStatusInfo(item.status);
                                        const currentStatus = item.status || 'pending';

                                        return (
                                            <tr key={item.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {item.request_type === 'network_return' ? (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">廃止（返却）</span>
                                                    ) : (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">利用申請</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.applicant_name ?? item.user?.name ?? '---'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.hardware?.management_number ?? '---'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.hardware?.product_name ?? item.hardware?.model_number ?? 'ID: ' + item.hardware_id}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                                                    {item.assigned_table === 'server' || item.hardware?.category === 'server' ? 'サーバー用IP' : (item.assigned_table === 'firewall' ? 'FW下機器用IP' : (item.remark || item.assigned_table || '---'))}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                    {item.assigned_ip ? (
                                                        <span className="text-indigo-600 font-semibold">{item.assigned_ip}</span>
                                                    ) : (
                                                        <span className="text-gray-400">未選定</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusInfo.className}`}>
                                                        {statusInfo.text}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    {currentStatus === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleProcess(item.id)}
                                                                className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded transition"
                                                            >
                                                                申請受領
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(item.id)}
                                                                className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded transition"
                                                            >
                                                                削除
                                                            </button>
                                                        </>
                                                    )}

                                                    {currentStatus === 'processing' && (
                                                        <>
                                                            {item.request_type === 'network_return' ? (
                                                                <button
                                                                    onClick={() => handleCompleteReturn(item.id)}
                                                                    className="text-orange-600 hover:text-orange-900 bg-orange-50 px-3 py-1 rounded transition"
                                                                >
                                                                    IPアドレス返却
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => openIpSelectModal(item)}
                                                                    className="text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1 rounded transition"
                                                                >
                                                                    IPアドレス選定
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => handleDelete(item.id)}
                                                                className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded transition"
                                                            >
                                                                削除
                                                            </button>
                                                        </>
                                                    )}

                                                    {currentStatus === 'ip_selected' && (
                                                        <>
                                                            <button
                                                                onClick={() => openIpSelectModal(item)}
                                                                className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 px-3 py-1 rounded transition"
                                                            >
                                                                編集
                                                            </button>
                                                            <button
                                                                onClick={() => handleComplete(item.id)}
                                                                className="text-green-600 hover:text-green-900 bg-green-50 px-3 py-1 rounded transition"
                                                            >
                                                                IPアドレス登録
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(item.id)}
                                                                className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded transition"
                                                            >
                                                                削除
                                                            </button>
                                                        </>
                                                    )}

                                                    {currentStatus === 'completed' && (
                                                        <button
                                                            onClick={() => handleDelete(item.id)}
                                                            className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded transition"
                                                        >
                                                            削除
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-4 text-center text-sm text-gray-500">
                                            申請データはありません。
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* IPアドレス選定モーダル */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">IPアドレス選定</h2>
                        
                        <form onSubmit={handleSaveIpSelection}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    参照元管理台帳の選択
                                </label>
                                <select
                                    value={assignedTable}
                                    onChange={(e) => {
                                        setAssignedTable(e.target.value);
                                        setAssignedIp(''); // テーブル切り替え時にIP選択をリセット
                                    }}
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                                >
                                    <option value="firewall">/admin/network/firewall (FW下IP台帳)</option>
                                    {isServerCategory && (
                                        <option value="server">/admin/network/server (サーバー用IP台帳)</option>
                                    )}
                                </select>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    割り当てるIPアドレス
                                </label>
                                <select
                                    value={assignedIp}
                                    onChange={(e) => setAssignedIp(e.target.value)}
                                    required
                                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                                >
                                    <option value="">-- 未登録のIPアドレスを選択してください --</option>
                                    {availableIps && availableIps.length > 0 ? (
                                        availableIps.map((ip) => (
                                            <option key={ip} value={ip}>
                                                {ip}
                                            </option>
                                        ))
                                    ) : (
                                        <option value="" disabled>利用可能なIPアドレスがありません</option>
                                    )}
                                </select>
                            </div>

                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300 transition"
                                >
                                    キャンセル
                                </button>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 text-white px-4 py-2 rounded text-sm hover:bg-indigo-700 transition"
                                >
                                    保存
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}