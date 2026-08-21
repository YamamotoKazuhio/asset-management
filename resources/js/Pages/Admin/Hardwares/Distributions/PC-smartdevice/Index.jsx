import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, assignments = [], returnRequests = [] }) {
    const [activeTab, setActiveTab] = useState('distribution');

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        in_progress: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        processing: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        ready: { label: "配布処理待ち", color: "bg-purple-100 text-purple-800 cursor-pointer hover:opacity-80" }, // 変更：クリック可能に
        completed: { label: "配布済み・完了", color: "bg-green-100 text-green-800 cursor-pointer hover:opacity-80" },
        closed: { label: "クローズ（完了）", color: "bg-gray-200 text-gray-800 cursor-pointer hover:opacity-80" },
        return_pending: { label: "返却申請中", color: "bg-orange-100 text-orange-800" },
        return_waiting: { label: "返却待ち", color: "bg-orange-200 text-orange-800" },
        returned: { label: "返却済み", color: "bg-gray-200 text-gray-800" },
    };

    const getStatusInfo = (status) => {
        if (!status) return { label: '-', color: 'bg-gray-100 text-gray-800' };
        const key = String(status).trim().toLowerCase();
        return statusMap[key] || { label: status, color: 'bg-gray-100 text-gray-800' };
    };

    const handleStatusClick = (a) => {
        const currentStatus = String(a.status || '').trim().toLowerCase();
        
        if (currentStatus === 'pending') {
            router.patch(route('admin.distributions.updateStatus', a.id), { status: 'in_progress' });
        } else if (currentStatus === 'ready') {
            // 「配布処理待ち」をクリックした場合、確定処理（complete）を呼び出して完了ステータスにし、一覧から非表示にする
            if (confirm('この申請の配布処理を完了し、機器台帳への反映およびライセンス割り当てを行いますか？')) {
                router.patch(route('admin.distributions.complete', a.id));
            }
        } else if (currentStatus === 'completed' || currentStatus === 'closed') {
            if (confirm('この申請を一覧から非表示にしますか？（データは履歴に残ります）')) {
                router.patch(route('admin.distributions.updateStatus', a.id), { status: 'completed' });
            }
        } else {
            // その他の場合は編集画面へ
            router.get(route('admin.distributions.pc-smartdevice.edit', a.id));
        }
    };

    const handleDelete = (id) => {
        if (confirm('本当にこの申請レコードを削除（取り消し）しますか？')) {
            router.delete(route("admin.distributions.destroy", id));
        }
    };

    const approveReturn = (id) => { router.patch(route('admin.distributions.approve', id)); };
    const completeReturn = (id) => { router.patch(route('admin.distributions.completeReturn', id)); };
    const finalizeReturn = (id) => { 
        if (confirm('完了してレコードを削除しますか？')) {
            router.delete(route('admin.distributions.finalize', id)); 
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="配布・返却管理" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">PC／スマートデバイス配布・返却申請管理</h1>
                
                <div className="mb-6 flex items-center justify-between">
                    <div className="flex space-x-4">
                        <Link 
                            href={route('admin.distributions.top')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                        >
                            ← 配布・返却管理トップへ戻る
                        </Link>
                    </div>
                    <div>
                        <Link 
                            href={route('admin.histories.pcSmartdevice')} 
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm font-semibold shadow-sm"
                        >
                            📋 申請履歴一覧を見る
                        </Link>
                    </div>
                </div>

                <div className="flex border-b mb-6">
                    <button 
                        className={`px-6 py-2 ${activeTab === 'distribution' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('distribution')}
                    >
                        配布申請 ({assignments.length})
                    </button>
                    <button 
                        className={`px-6 py-2 ${activeTab === 'return' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('return')}
                    >
                        返却申請 ({returnRequests.length})
                    </button>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {activeTab === 'distribution' ? (
                                    <>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">社員番号</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">氏名</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">区分</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">機器カテゴリ</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">管理番号</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">機器名</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">設置場所</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {activeTab === 'distribution' ? (
                                assignments.map((a) => {
                                    const statusInfo = getStatusInfo(a.status);
                                    const currentStatus = String(a.status || '').trim().toLowerCase();
                                    return (
                                        <tr key={a.id}>
                                            <td className="px-6 py-4 text-sm">{a.applicant_data?.employee_number || '-'}</td>
                                            <td className="px-6 py-4 text-sm">{a.user?.name || '-'}</td>
                                            <td className="px-6 py-4 text-sm">{a.request_type || '-'}</td>
                                            <td className="px-6 py-4 text-sm">{a.applicant_data?.category || '-'}</td>
                                            <td className="px-6 py-4 text-sm">
                                                <button
                                                    type="button"
                                                    onClick={() => handleStatusClick(a)}
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer hover:opacity-80 ${statusInfo.color}`}
                                                >
                                                    {statusInfo.label} 
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 text-sm flex space-x-2">
                                                {currentStatus !== 'completed' && currentStatus !== 'closed' && (
                                                    <>
                                                        <Link href={route('admin.distributions.pc-smartdevice.edit', a.id)} className="text-blue-600 hover:text-blue-900">編集</Link>
                                                        <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-900">取り消し</button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                returnRequests.map((r) => {
                                    const statusInfo = getStatusInfo(r.status);
                                    const currentStatus = String(r.status || '').trim().toLowerCase();
                                    return (
                                        <tr key={r.id}>
                                            <td className="px-6 py-4 text-sm">{r.user?.name || '-'}</td>
                                            <td className="px-6 py-4 text-sm">{r.applicant_data?.management_number || '-'}</td>
                                            <td className="px-6 py-4 text-sm">{r.applicant_data?.product_name || '機器不明'}</td>
                                            <td className="px-6 py-4 text-sm">{r.applicant_data?.location || '-'}</td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.color}`}>
                                                    {statusInfo.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm space-x-2">
                                                {currentStatus === 'return_pending' && <button onClick={() => approveReturn(r.id)} className="text-blue-600 hover:underline">承認</button>}
                                                {currentStatus === 'return_waiting' && <button onClick={() => completeReturn(r.id)} className="text-yellow-600 hover:underline">返却済みにする</button>}
                                                {currentStatus === 'returned' && <button onClick={() => finalizeReturn(r.id)} className="text-red-600 hover:underline">削除</button>}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}