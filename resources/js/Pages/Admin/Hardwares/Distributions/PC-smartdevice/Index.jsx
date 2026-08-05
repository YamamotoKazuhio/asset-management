import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, assignments = [], returnRequests = [] }) {
    const [activeTab, setActiveTab] = useState('distribution');

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        in_progress: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        ready: { label: "対応完了（受取り待ち）", color: "bg-purple-100 text-purple-800" },
        completed: { label: "配布済み・完了", color: "bg-green-100 text-green-800 cursor-pointer hover:opacity-80" },
        // 返却系のステータス
        return_pending: { label: "返却申請中", color: "bg-orange-100 text-orange-800" },
        return_waiting: { label: "返却待ち", color: "bg-orange-200 text-orange-800" },
        returned: { label: "返却済み", color: "bg-gray-200 text-gray-800" },
    };

    // ステータスに応じたアクション分岐
    const handleStatusClick = (a) => {
        if (a.status === 'pending') {
            // 申請受領待ち → 対応中 へ更新
            router.patch(route('admin.distributions.updateStatus', a.id), { status: 'in_progress' });
        } else if (a.status === 'in_progress') {
            // 対応中 → 編集画面（Prepare画面）へ遷移
            router.get(route('admin.distributions.prepare', a.id));
        } else if (a.status === 'completed') {
            // 「配布済み・完了」をクリックしたときに一覧から非表示にする（ステータスを保持したまま完了扱いとして処理など）
            if (confirm('この申請を一覧から非表示にしますか？（データは履歴に残ります）')) {
                router.patch(route('admin.distributions.updateStatus', a.id), { status: 'completed' });
            }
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
                
                {/* ナビゲーションリンク群 */}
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
                        {/* 履歴一覧画面へのリンクボタン */}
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
                                assignments.map((a) => (
                                    <tr key={a.id}>
                                        <td className="px-6 py-4 text-sm">{a.applicant_data?.employee_number || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{a.user?.name || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{a.request_type || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{a.applicant_data?.category || '-'}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <button
                                                type="button"
                                                onClick={() => handleStatusClick(a)}
                                                className={`px-3 py-1 rounded-full text-xs font-semibold ${statusMap[a.status]?.color || 'bg-gray-100'}`}
                                            >
                                                {statusMap[a.status]?.label || `(${a.status})`} 
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-sm flex space-x-2">
                                            {a.status !== 'completed' && (
                                                <>
                                                    <Link href={route('admin.distributions.prepare', a.id)} className="text-blue-600 hover:text-blue-900">編集</Link>
                                                    <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-900">取り消し</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                returnRequests.map((r) => (
                                    <tr key={r.id}>
                                        <td className="px-6 py-4 text-sm">{r.user?.name || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{r.applicant_data?.management_number || '-'}</td>
                                        <td className="px-6 py-4 text-sm">{r.applicant_data?.product_name || '機器不明'}</td>
                                        <td className="px-6 py-4 text-sm">{r.applicant_data?.location || '-'}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusMap[r.status]?.color || 'bg-gray-100'}`}>
                                                {statusMap[r.status] ? statusMap[r.status].label : r.status}
                                            </span>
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