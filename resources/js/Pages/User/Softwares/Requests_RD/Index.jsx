import React from 'react';
import { Link, Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function SoftwareInstallationRemovalList({ auth, requests }) {
    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア 登録・滅却申請一覧" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">ソフトウェア 登録・滅却申請一覧</h1>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-4 text-gray-600">
                            <div className="flex space-x-4 mb-6">
                                {/* 一般ユーザー（非管理者）のみ表示するリンク */}
                                {auth.user.is_admin !== true && (
                                    <Link 
                                        href={route("user.dashboard")} 
                                        className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                                    >
                                        ハードウェア・ソフトウェア・ネットワーク申請へ戻る
                                    </Link>
                                )}

                                {/* 管理者のみ表示するリンク */}
                                {auth.user.is_admin === true && (
                                    <Link 
                                        href={route('admin.dashboard.request')} 
                                        className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                                    >
                                        マイページ（自身の設定・申請）に戻る
                                    </Link>
                                )}
                                <Link
                                    href={route('requests.software_register_create')}
                                    className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
                                >
                                    新規登録申請
                                </Link>
                                <Link
                                    href={route('requests.software_return_create')}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                >
                                    滅却申請
                                </Link>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請種別</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">メーカー</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">製品名</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ライセンスキー</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ライセンス数</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">保守期限</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">社員番号 / 氏名 / 部署</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {requests && requests.length > 0 ? (
                                            requests.map((item) => {
                                                // ステータスが完了、滅却済み、承認済み、滅却完了などの場合に「確認済み」を表示させる判定
                                                const isFinished = ['完了', '滅却済み', '承認済み', '滅却完了'].includes(item.status);

                                                return (
                                                    <tr key={item.id}>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.id}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                                {item.request_type}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.manufacturer}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.product_name}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.license_key || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.license_count || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{item.maintenance_deadline || '-'}</td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {item.employee_number} / {item.name} / {item.department}
                                                        </td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                            {isFinished ? (
                                                                <Link
                                                                    href={route('requests.software_rd_hide', item.id)}
                                                                    method="patch"
                                                                    as="button"
                                                                    className="text-blue-600 hover:text-blue-950 font-semibold"
                                                                >
                                                                    確認済み
                                                                </Link>
                                                            ) : (
                                                                <Link
                                                                    href={route('requests.software_rd_destroy', item.id)}
                                                                    method="delete"
                                                                    as="button"
                                                                    className="text-red-600 hover:text-red-900"
                                                                >
                                                                    取り消し
                                                                </Link>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="10" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    ソフトウェアの登録・滅却申請データはありません。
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