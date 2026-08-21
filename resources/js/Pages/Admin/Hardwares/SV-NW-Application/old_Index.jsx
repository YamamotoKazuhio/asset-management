import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, assignments = [], returnRequests = [] }) {
    const [activeTab, setActiveTab] = useState('distribution');

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        in_progress: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        ready: { label: "対応完了（受取り待ち）", color: "bg-purple-100 text-purple-800" },
        completed: { label: "受け取り済み", color: "bg-green-100 text-green-800" },
        return_pending: { label: "返却申請中", color: "bg-orange-100 text-orange-800" },
        return_waiting: { label: "返却待ち", color: "bg-orange-200 text-orange-800" },
        returned: { label: "返却済み", color: "bg-gray-200 text-gray-800" },
    };

    const handleStatusClick = (a) => {
        if (a.status === 'pending') {
            router.patch(route('admin.distributions.updateStatus', a.id), { status: 'in_progress' });
        } else if (a.status === 'in_progress') {
            router.get(route('admin.distributions.prepare', a.id));
        } else if (a.status === 'ready') {
            if (confirm('受取りが完了しました。レコードを削除しますか？')) {
                router.delete(route("admin.distributions.destroy", a.id));
            }
        }
    };

    const handleDelete = (id) => {
        if (confirm('本当にこの申請レコードを削除（取り消し）しますか？')) {
            router.delete(route("admin.distributions.destroy", id));
        }
    };

    const approveReturn = (id) => { 
    router.patch(route('admin.distributions.approve', id), {}, { preserveScroll: true }); 
};

const completeReturn = (id) => { 
    router.patch(route('admin.distributions.complete-return', id), {}, { preserveScroll: true }); 
};

const finalizeReturn = (id) => { 
    if (confirm('完了してレコードを削除しますか？')) {
        router.delete(route('admin.distributions.finalize', id), { preserveScroll: true }); 
    }
};

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="SV/NW_配布・返却管理" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">サーバー／ネットワーク機器配布・返却申請管理</h1>
                <div className="mb-6">
                    <Link href={route('admin.dashboard.management')} className="text-indigo-600 hover:text-indigo-900 underline">
                        &larr; 管理者トップページへ戻る
                    </Link>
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
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">機器カテゴリ</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">機器名</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                                    </>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {activeTab === 'distribution' ? (
                                assignments.map((a) => (
                                    <tr key={a.id}>
                                        {/* コントローラーで整形済みのフラットなデータを参照 */}
                                        <td className="px-6 py-4 text-sm">{a.employee_number || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{a.user?.name || '-'}</td>
                                        <td className="px-6 py-4 text-sm capitalize">{a.category || '-'}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <button
                                                onClick={() => handleStatusClick(a)}
                                                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${statusMap[a.status]?.color || 'bg-gray-100'}`}
                                            >
                                                {statusMap[a.status]?.label || `(${a.status})`}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-sm flex space-x-2">
                                            <Link href={route('admin.distributions.prepare', a.id)} className="text-blue-600 hover:text-blue-900">編集</Link>
                                            <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-900">取り消し</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                returnRequests.map((r) => (
                                    <tr key={r.id}>
                                        <td className="px-6 py-4 text-sm">{r.user?.name || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{r.hardware?.product_name || '機器不明'}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-orange-600">
                                            {statusMap[r.status] ? statusMap[r.status].label : r.status}
                                        </td>
                                        <td className="px-6 py-4 text-sm space-x-2">
                                            {r.status === 'return_pending' && <button onClick={() => approveReturn(r.id)} className="text-blue-600 hover:underline">承認</button>}
                                            {r.status === 'return_waiting' && <button onClick={() => completeReturn(r.id)} className="text-yellow-600 hover:underline">返却済みにする</button>}
                                            {r.status === 'returned' && <button onClick={() => finalizeReturn(r.id)} className="text-red-600 hover:underline">削除</button>}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}