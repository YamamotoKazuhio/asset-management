import React from 'react';
import { Link, Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function InstallationRemovalList({ auth, requests }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
        >
            <Head title="サーバー 登録・滅却申請一覧" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">サーバー 登録・滅却申請一覧</h1>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-600">
                            {/* ナビゲーションおよびアクションボタンエリア */}
                            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                                <div>
                                    {auth.user.is_admin ? (
                                        <Link
                                            href={route('admin.dashboard.request')} 
                                            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                                        >
                                            マイページ（自身の設定・申請）に戻る
                                        </Link>
                                    ) : (
                                        <Link
                                            href={route("user.dashboard")}
                                            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                                        >
                                            ハードウェア・ソフトウェア・ネットワーク申請へ戻る
                                        </Link>
                                    )}
                                </div>
                                <div className="flex space-x-3">
                                    <Link
                                        href={route('requests.server_register_create')}
                                        className="bg-indigo-600 text-white px-5 py-2 rounded-md hover:bg-indigo-700 transition"
                                    >
                                        新規登録申請
                                    </Link>
                                    <Link
                                        href={route('requests.serverRD_return_create')}
                                        className="bg-green-600 text-white px-5 py-2 rounded-md hover:bg-green-700 transition"
                                    >
                                        滅却申請
                                    </Link>
                                </div>
                            </div>

                            {/* 一覧テーブル */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申請種別</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">管理番号</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">メーカー</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">製品名</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">モデル</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">シリアル番号</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保守期限</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ステータス</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申請日時</th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {requests && requests.length > 0 ? (
                                            requests.map((item) => {
                                                // ステータスが「完了」または「返却済み」等であるかを判定
                                                const isCompleted = item.status === '完了' || item.status === '返却済み' || item.status === 'completed';

                                                return (
                                                    <tr key={item.id}>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.id}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                                {item.request_type}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.management_number}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.manufacturer || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.product_name || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.model || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.serial_no || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.maintenance_deadline || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {new Date(item.created_at).toLocaleString()}
                                                        </td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            {isCompleted ? (
                                                                // ステータスが「完了」の場合は操作をハイフン表示にする
                                                                <span className="text-gray-500">-</span>
                                                            ) : (
                                                                // 未完了の場合は従来の編集・取り消しリンクを表示
                                                                <>
                                                                    {item.status === '承認待ち' && (
                                                                        <Link
                                                                            href={route('requests.server_rd_edit', item.id)}
                                                                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                                        >
                                                                            編集
                                                                        </Link>
                                                                    )}
                                                                    <Link
                                                                        href={route('requests.server_rd_destroy', item.id)}
                                                                        method="delete"
                                                                        as="button"
                                                                        className="text-red-600 hover:text-red-900"
                                                                    >
                                                                        取り消し
                                                                    </Link>
                                                                </>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="11" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    登録・滅却申請のデータはありません。
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}