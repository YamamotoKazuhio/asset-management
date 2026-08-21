import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, requests = [], returnRequests = [] }) {
    const [activeTab, setActiveTab] = useState('distribution');

    // ステータスマップ
    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        processing: { label: "処理中", color: "bg-blue-100 text-blue-800" },
        approved: { label: "承認済み", color: "bg-green-100 text-green-800" },
        completed: { label: "完了", color: "bg-green-100 text-green-800" },
        out_of_licenses: { label: "ライセンスなし", color: "bg-red-100 text-red-800" },
        returned: { label: "返却処理済み", color: "bg-gray-200 text-gray-800" },
    };

    // ライセンス残数チェックロジック
    const getDisplayStatus = (item) => {
        if (item.status === 'pending' && item.software) {
            const remaining = item.software.total_licenses - item.software.used_licenses;
            if (remaining <= 0) return 'out_of_licenses';
        }
        return item.status;
    };

    // 承認処理（配布用）
    const handleApprove = (id) => {
        if (confirm('この申請を承認してライセンスを付与しますか？')) {
            router.patch(route('admin.software-requests.approve', id));
        }
    };

    // 承認処理（返却用）
    const handleApproveReturn = (id) => {
        if (confirm('この返却申請を承認してライセンスを解放しますか？')) {
            router.patch(route('admin.software-requests.approve-return', id));
        }
    };

    // 確認済み（非表示）処理
    const handleHide = (id) => {
        if (confirm('この項目を確認済み（非表示）にしますか？')) {
            router.patch(route('admin.software-requests.hide', id));
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア配布・返却管理" />
            
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">ソフトウェア配布・返却申請管理</h1>
                
                <div className="mb-6 flex justify-between items-center">
                    <Link href={route('admin.dashboard.management')} 
                    className="text-indigo-600 hover:text-indigo-900 underline">
                        管理者の管理項目へ戻る
                    </Link>
    
                    <Link 
                        href={route('admin.software-management.history')} 
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm"
                    >
                        履歴一覧を見る
                    </Link>
                </div>

                {/* タブ切り替え */}
                <div className="flex border-b mb-6">
                    <button 
                        className={`px-6 py-2 ${activeTab === 'distribution' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('distribution')}
                    >
                        配布申請 ({requests.length})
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ソフトウェア名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {(activeTab === 'distribution' ? requests : returnRequests).map((item) => {
                                const displayStatus = getDisplayStatus(item);
                                return (
                                    <tr key={item.id}>
                                        <td className="px-6 py-4 text-sm">{item.user?.name || '-'}</td>
                                        <td className="px-6 py-4 text-sm">
                                            {item.software?.product_name || '不明'} ({item.software?.maker || '-'})
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusMap[displayStatus]?.color || 'bg-gray-100'}`}>
                                                {statusMap[displayStatus]?.label || displayStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm space-x-3">
                                            {/* 配布タブの操作 */}
                                            {activeTab === 'distribution' && (
                                                <>
                                                    {displayStatus === 'pending' && (
                                                        <button onClick={() => router.patch(route('admin.software-requests.update-to-processing', item.id))} className="text-blue-600 hover:underline">対応開始</button>
                                                    )}
                                                    {displayStatus === 'processing' && (
                                                        <button onClick={() => handleApprove(item.id)} className="text-green-600 font-bold hover:underline">承認して付与</button>
                                                    )}
                                                    {displayStatus === 'out_of_licenses' && (
                                                        <button onClick={() => router.delete(route('admin.software-requests.destroy', item.id))} className="text-red-600 hover:underline">却下(削除)</button>
                                                    )}
                                                    {/* 承認済み・完了状態などの場合に一覧から非表示にするボタン */}
                                                    {(displayStatus === 'approved' || displayStatus === 'completed') && (
                                                        <button onClick={() => handleHide(item.id)} className="text-gray-600 hover:underline bg-red-100 text-red-800 px-2 py-1 rounded">確認済み(非表示)</button>
                                                    )}
                                                    <Link href={route('admin.software-requests.detail', item.id)} className="text-gray-600 hover:underline">詳細</Link>
                                                </>
                                            )}

                                            {/* 返却タブの操作 */}
                                            {activeTab === 'return' && (
                                                <>
                                                    {displayStatus !== 'returned' && (
                                                        <button onClick={() => handleApproveReturn(item.id)} className="text-green-600 font-bold hover:underline">
                                                            返却を承認する
                                                        </button>
                                                    )}
                                                    {displayStatus === 'returned' && (
                                                        <button onClick={() => handleHide(item.id)} className="text-gray-600 hover:underline bg-gray-100 px-2 py-1 rounded">確認済み(非表示)</button>
                                                    )}
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}