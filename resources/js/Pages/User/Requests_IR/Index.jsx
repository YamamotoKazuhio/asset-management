import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";

export default function Index({ auth, assignments = [] }) {
    // 申請取り消し処理
    const handleDelete = (id) => {
        if (confirm("本当にこの申請を取り消しますか？")) {
            router.delete(route("requests.server_destroy", id));
        }
    };

    // レコード削除処理（受け取り済み用）
    const handleRemoveRecord = (id) => {
        if (confirm("この履歴を削除しますか？")) {
            router.delete(route("requests.server_destroy", id));
        }
    };

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        in_progress: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        ready: { label: "対応完了（受取り待ち）", color: "bg-purple-100 text-purple-800" },
        completed: { label: "受け取り済み", color: "bg-green-100 text-green-800" },
        return_pending: { label: "返却申請中", color: "bg-orange-100 text-orange-800" },
        return_waiting: { label: "返却待ち", color: "bg-orange-200 text-orange-900" },
        returned: { label: "返却済み", color: "bg-gray-200 text-gray-800" },
    };

    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title="サーバー／NW機器 申請状況" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">サーバー／ネットワーク機器 設置・撤去申請一覧</h1>
                <div className="mb-8 flex items-center justify-between">
                    <Link href={route("requests.pc_sd_my_list")} className="text-indigo-600 hover:text-indigo-900 font-medium">
                        保有機器一覧へ
                    </Link>
                    <div className="flex space-x-4">
                        {/* 管理者・ユーザー共通のナビゲーション */}
                        {auth.user.is_admin ? (
                            <Link href={route('admin.dashboard.request')} className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition">
                                マイページ（自身の設定・申請）に戻る
                            </Link>
                        ) : (
                            <Link href={route("user.dashboard")} className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition">
                                ハードウェア・ソフトウェア・ネットワーク申請へ戻る
                            </Link>
                        )}

                        <Link
                            href={route('requests.server_create')}
                            className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 text-sm font-semibold"
                        >
                            設置申請
                        </Link>
                        <Link href={route('requests.server_removal.create')} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                            撤去申請
                        </Link>
                    </div>
                </div>

                <div className="bg-white shadow overflow-x-auto sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請区分</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">機器カテゴリ</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">管理番号</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">製品名</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">設置場所</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">IPアドレス</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">緊急度</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請日</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {assignments && assignments.length > 0 ? (
                                assignments.map((a) => (
                                    <tr key={a.id}>
                                        {/* ▼ 申請区分 ▼ */}
                                        <td className="px-4 py-4 font-medium">
                                            {a.request_type}
                                        </td>
                                        {/* ▼ 機器カテゴリ ▼ */}
                                        <td className="px-4 py-4">{a.category}</td>
                                        {/* ▼ 管理番号 ▼ */}
                                        <td className="px-4 py-4 text-gray-600">{a.management_number}</td>
                                        {/* ▼ 製品名 ▼ */}
                                        <td className="px-4 py-4 text-gray-800 font-semibold">{a.product_name}</td>
                                        {/* ▼ 設置場所 ▼ */}
                                        <td className="px-4 py-4 text-gray-600">{a.location || '-'}</td>
                                        {/* ▼ IPアドレス ▼ */}
                                        <td className="px-4 py-4 text-gray-600">{a.ip_address}</td>
                                        {/* ▼ 緊急度 ▼ */}
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${a.urgency === '緊急' ? 'text-red-600 bg-red-50' : 'text-gray-600'}`}>
                                                {a.urgency}
                                            </span>
                                        </td>
                                        {/* ▼ ステータス ▼ */}
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusMap[a.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                                                {statusMap[a.status]?.label || a.status}
                                            </span>
                                        </td>
                                        {/* ▼ 申請日 ▼ */}
                                        <td className="px-4 py-4 whitespace-nowrap text-gray-500">
                                            {a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}
                                        </td>
                                        {/* ▼ 操作 ▼ */}
                                        <td className="px-4 py-4 whitespace-nowrap">
                                            <div className="flex space-x-3">
                                                {a.status === 'pending' && (
                                                    <Link href={route('requests.server_edit', a.id)} className="text-indigo-600 hover:text-indigo-900 font-bold">編集</Link>
                                                )}
                                                {a.status === 'completed' ? (
                                                    <button onClick={() => handleRemoveRecord(a.id)} className="text-gray-500 hover:text-red-600 font-bold">削除</button>
                                                ) : (
                                                    <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-900 font-bold">取り消し</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="10" className="px-6 py-4 text-center text-gray-500">申請履歴はありません。</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}