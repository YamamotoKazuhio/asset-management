import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, registerRequests = [], disposeRequests = [] }) {
    const [activeTab, setActiveTab] = useState('register');

    const statusMap = {
        pending: { label: "承認待ち", color: "bg-yellow-100 text-yellow-800" },
        return_pending: { label: "返却承認待ち", color: "bg-yellow-100 text-yellow-800" },
        processing: { label: "処理中", color: "bg-blue-100 text-blue-800" },
        approved: { label: "承認済み", color: "bg-green-100 text-green-800" },
        returned: { label: "滅却済み", color: "bg-gray-200 text-gray-800" },
    };

    const handleApproveRegister = (id) => {
        if (confirm('この登録申請を承認してソフトウェア台帳に登録しますか？')) {
            router.patch(route('admin.software-rd-requests.approve-register', id));
        }
    };

    const handleApproveDispose = (id) => {
        if (confirm('この滅却申請を承認しますか？')) {
            router.patch(route('admin.software-rd-requests.approve-dispose', id));
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア登録・滅却申請管理" />
            
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">ソフトウェア登録・滅却申請管理</h1>
                
                <div className="mb-6 flex justify-between items-center">
                    <Link href={route('admin.dashboard.management')} className="text-indigo-600 hover:text-indigo-900 underline">
                        管理者の管理項目へ戻る
                    </Link>
                    <Link href={route('admin.software-rd-requests.history')} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm">
                        履歴一覧
                    </Link>
                </div>

                {/* タブ切り替え */}
                <div className="flex border-b mb-6">
                    <button 
                        className={`px-6 py-2 ${activeTab === 'register' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('register')}
                    >
                        登録申請 ({registerRequests.length})
                    </button>
                    <button 
                        className={`px-6 py-2 ${activeTab === 'dispose' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('dispose')}
                    >
                        滅却申請 ({disposeRequests.length})
                    </button>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">メーカー / 製品名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {(activeTab === 'register' ? registerRequests : disposeRequests).map((item) => (
                                <tr key={item.id}>
                                    <td className="px-6 py-4 text-sm">
                                        {item.name || item.user?.name || '-'} ({item.department || '-'})
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {item.manufacturer} - {item.product_name}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusMap[item.status]?.color || 'bg-gray-100'}`}>
                                            {statusMap[item.status]?.label || item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm space-x-3">
                                        {activeTab === 'register' && (
                                            <>
                                                {item.status === 'pending' && (
                                                    <button onClick={() => router.patch(route('admin.software-rd-requests.update-to-processing', item.id))} className="text-blue-600 hover:underline">対応開始</button>
                                                )}
                                                {item.status === 'processing' && (
                                                    <button onClick={() => handleApproveRegister(item.id)} className="text-green-600 font-bold hover:underline">承認して登録</button>
                                                )}
                                            </>
                                        )}

                                        {activeTab === 'dispose' && (
                                            <button onClick={() => handleApproveDispose(item.id)} className="text-green-600 font-bold hover:underline">
                                                滅却を承認する
                                            </button>
                                        )}

                                        <Link href={route('admin.software-rd-requests.detail', item.id)} className="text-gray-600 hover:underline">詳細</Link>
                                        <button onClick={() => { if(confirm('完了しますか？')) router.delete(route('admin.software-rd-requests.destroy', item.id)); }} className="text-red-600 hover:underline">完了</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}