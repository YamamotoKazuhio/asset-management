import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";

export default function Index({ auth, softwareRequests = [] }) {
    // 申請取り消し処理
    const handleDelete = (id) => {
        if (confirm("本当にこの申請を取り消しますか？")) {
            router.delete(route("software-requests.destroy", id));
        }
    };

    // 確認済み（非表示）処理
    const handleHide = (id) => {
        if (confirm("この申請を確認済み（非表示）にしますか？")) {
            router.patch(route("software-requests.hide", id));
        }
    };

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        processing: { label: "申請受領済み", color: "bg-yellow-100 text-yellow-800" },
        approved: { label: "承認済み", color: "bg-blue-100 text-blue-800" },
        rejected: { label: "却下", color: "bg-red-100 text-red-800" },
        completed: { label: "付与完了", color: "bg-green-100 text-green-800" },
        returned: { label: "返却完了", color: "bg-gray-200 text-gray-800" },
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア申請一覧" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">ソフトウェア付与・返却申請一覧</h1>

                <div className="mb-8 flex items-center justify-between">
                    <Link href={route("my_softwares.index")} className="text-indigo-600 hover:text-indigo-900 font-medium">
                        使用ソフトウェア一覧へ
                    </Link>

                    <div className="flex space-x-4">
                        {auth.user.is_admin === false || auth.user.is_admin === 0 ? (
                            <Link 
                                href={route("user.dashboard")} 
                                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                            >
                                ハードウェア・ソフトウェア・ネットワーク申請管理へ戻る
                            </Link>
                        ) : null}

                        {auth.user.is_admin === true || auth.user.is_admin === 1 ? (
                            <Link 
                                href={route('admin.dashboard.request')} 
                                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                            >
                                マイページ（自身の設定・申請）に戻る
                            </Link>
                        ) : null}

                        <Link href={route("software-requests.create")} className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700">
                            ソフトウェア配布・返却申請
                        </Link>
                    </div>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請区分</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ソフトウェア名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請日</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {softwareRequests && softwareRequests.length > 0 ? (
                                softwareRequests.map((req) => (
                                    <tr key={req.id}>
                                        <td className="px-6 py-4 text-sm font-medium">
                                            {req.type === 'return' ? '返却申請' : '付与申請'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {req.software?.product_name || '不明'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {/* ライセンス不足判定の表示 */}
                                            {req.is_out_of_stock ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                    ライセンス不足のため却下
                                                </span>
                                            ) : (
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusMap[req.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                                                    {statusMap[req.status]?.label || req.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {req.created_at ? new Date(req.created_at).toLocaleDateString() : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-3">
                                            {/* 取り消しボタン：ステータスが pending またはライセンス不足の場合 */}
                                            {(req.status === 'pending' || req.is_out_of_stock) && (
                                                <button 
                                                    onClick={() => handleDelete(req.id)} 
                                                    className="text-red-600 hover:text-red-900 font-bold"
                                                >
                                                    取り消し
                                                </button>
                                            )}

                                            {/* 確認済みボタン：ステータスが completed または returned の場合 */}
                                            {(req.status === 'completed' || req.status === 'returned') && (
                                                <button 
                                                    onClick={() => handleHide(req.id)} 
                                                    className="text-gray-600 hover:text-gray-900 font-bold"
                                                >
                                                    確認済み
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">申請履歴はありません。</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}