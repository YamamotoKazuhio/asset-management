import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function HistoriesNWIndex({ auth, histories, title }) {
    // ステータスの日本語表示およびスタイル定義
    const getStatusInfo = (status) => {
        switch (status) {
            case 'completed':
                return { text: '完了', className: 'bg-green-100 text-green-800' };
            default:
                return { text: status || '完了', className: 'bg-green-100 text-green-800' };
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={title || "ネットワーク申請承認 履歴一覧"} />

            <div className="max-w-7xl mx-auto p-6 lg:p-8">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">
                    {title || "ネットワーク申請承認 履歴一覧"}
                </h1>

                {/* 戻るボタン */}
                <div className="mb-6 flex space-x-4">
                    <Link 
                        href={route('admin.network-requests.index')} 
                        className="text-indigo-600 hover:text-indigo-900 underline"
                    >
                        ネットワーク申請管理へ戻る
                    </Link>
                    <a 
                        href={route('admin.histories.network.export')} 
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2"
                    >
                        📥 CSVエクスポート
                    </a>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請種別</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">対象機器</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">割当IPアドレス</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">完了日時</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {histories && histories.length > 0 ? (
                                    histories.map((item) => {
                                        const statusInfo = getStatusInfo(item.status);
                                        const isReturn = item.request_type === 'network_return';

                                        return (
                                            <tr key={item.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.id}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    {isReturn ? (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">廃止（返却）</span>
                                                    ) : (
                                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">利用申請</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.applicant_name ?? item.user?.name ?? '---'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.hardware?.product_name ?? item.hardware?.management_number ?? '---'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                    {item.assigned_ip ? (
                                                        <span className="text-indigo-600 font-semibold">{item.assigned_ip}</span>
                                                    ) : (
                                                        <span className="text-gray-400">---</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusInfo.className}`}>
                                                        {statusInfo.text}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item.updated_at ? new Date(item.updated_at).toLocaleString() : '---'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                                            履歴データはありません。
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}