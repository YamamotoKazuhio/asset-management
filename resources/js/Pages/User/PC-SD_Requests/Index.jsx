import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router } from "@inertiajs/react";

export default function Index({ auth, assignments = [] }) {
    // 申請取り消し処理
    const handleDelete = (id) => {
        if (confirm("本当にこの申請を取り消しますか？")) {
            router.delete(route("requests.pc_sd_destroy", id));
        }
    };

    // レコード非表示処理（受け取り済み用）
    const handleRemoveRecord = (id) => {
        if (confirm("この申請を受け取り済みとして一覧から非表示にしますか？")) {
            router.patch(route("requests.pc_sd_hide", id), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    // 必要に応じて成功時の処理
                },
            });
        }
    };

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        in_progress: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        ready: { label: "対応完了（受取り待ち）", color: "bg-purple-100 text-purple-800" },
        completed: { label: "受け取り済み", color: "bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer" },
        return_pending: { label: "返却申請中", color: "bg-orange-100 text-orange-800" },
        return_waiting: { label: "返却待ち", color: "bg-orange-200 text-orange-900" },
        returned: { label: "返却済み", color: "bg-gray-200 text-gray-800" },
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="PC-SmartDevice申請状況" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">PC／スマートデバイス配布・返却申請一覧</h1>
                <div className="mb-8 flex items-center justify-between">
                    <Link href={route("requests.pc_sd_my_list")} className="text-indigo-600 hover:text-indigo-900 font-medium">
                        保有機器一覧へ
                    </Link>
                    <div className="flex space-x-4">
                        {auth.user.is_admin === false || auth.user.is_admin === 0 ? (
                            <Link 
                                href={route("user.dashboard")} 
                                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                            >
                                ハードウェア・ソフトウェア・ネットワーク申請へ戻る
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

                        <Link href={route("requests.create")} className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700">
                            新規ハードウェアを申請する
                        </Link>
                        <Link href={route('requests.return_create')} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                            返却申請を行う
                        </Link>
                    </div>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請区分</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">管理番号</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">機器カテゴリ</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">緊急度</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請日</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {assignments && assignments.length > 0 ? (
                                assignments.map((a) => {
                                    // 申請区分の重複表示を完全に防ぐための判定処理
                                    const isReturnAssignment = 
                                        a.assignment_type === 'return' || 
                                        ['return_pending', 'return_waiting', 'returned'].includes(a.status);

                                    return (
                                        <tr key={a.id}>
                                            <td className="px-6 py-4 text-sm font-medium">
                                                {isReturnAssignment ? '返却申請' : '配布申請'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {a.management_number}
                                            </td>
                                            <td className="px-6 py-4 text-sm">
                                                {a.category}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${a.request_type === '緊急' ? 'text-red-600 bg-red-50' : 'text-gray-600'}`}>
                                                    {a.request_type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {/* ステータスが completed のときだけクリック可能にし、確認ダイアログを表示して非表示処理を呼び出す */}
                                                {a.status === 'completed' ? (
                                                    <span 
                                                        onClick={() => handleRemoveRecord(a.id)}
                                                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusMap[a.status]?.color || 'bg-green-100 text-green-800'}`}
                                                        title="クリックすると一覧から非表示にします"
                                                    >
                                                        {statusMap[a.status]?.label || a.status}
                                                    </span>
                                                ) : (
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusMap[a.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                                                        {statusMap[a.status]?.label || a.status}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <div className="flex space-x-3">
                                                    {a.status === 'pending' && (
                                                        <Link 
                                                            href={route('requests.pc_sd_edit', a.id)} 
                                                            className="text-indigo-600 hover:text-indigo-900 font-bold"
                                                        >
                                                            編集
                                                        </Link>
                                                    )}
                                                    {/* ステータスが「完了」または「返却完了」の場合は「確認済み」をクリック可能なボタン／リンクにする */}
                                                    {a.status === '完了' || a.status === '返却完了' ? (
                                                        <button 
                                                            onClick={() => handleRemoveRecord(a.id)} 
                                                            className="text-green-600 hover:text-green-900 font-bold"
                                                            title="クリックすると一覧から非表示にします"
                                                        >
                                                            確認済み
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:text-red-900 font-bold">
                                                            取り消し
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">申請履歴はありません。</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}