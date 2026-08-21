import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function HistoriesIndex({ auth, histories, title }) {
    // 検索クエリ用のステート
    const [searchQuery, setSearchQuery] = useState('');

    // データの絞り込み（申請者名や管理番号、社員番号などで簡易検索）
    const filteredHistories = (histories || []).filter((item) => {
        const query = searchQuery.toLowerCase();
        const userName = item.user?.name || item.user_name || item.applicant_name || '';
        const employeeNumber = item.user?.employee_number || item.applicant_data?.employee_number || '';
        const mgmtNumber = item.hardware?.management_number || item.management_number || '';
        const requestType = item.request_type || item.type || '';

        return (
            userName.toLowerCase().includes(query) ||
            employeeNumber.toLowerCase().includes(query) ||
            mgmtNumber.toLowerCase().includes(query) ||
            requestType.toLowerCase().includes(query)
        );
    });

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={title || 'PC-SD申請 履歴一覧'} />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            {title || 'PC／スマートデバイス配布・返却申請 履歴一覧'}
                        </h2>
                        {/* ヘッダー部分に戻るボタンを配置 */}
                        <Link
                            href={route('admin.distributions.pc-smartdevice.index')}
                            className="inline-flex items-center px-4 py-2 bg-gray-200 border border-transparent rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-300 focus:bg-gray-300 active:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            一覧に戻る
                        </Link>
                    </div>
            
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            
                            {/* 検索・フィルターエリア ＆ CSVダウンロードボタン */}
                            <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                                <div className="w-full sm:w-1/3">
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="社員番号、申請者名や管理番号で検索..."
                                        className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm"
                                    />
                                </div>
                                <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end">
                                    <div className="text-sm text-gray-500">
                                        件数: {filteredHistories.length} 件
                                    </div>
                                    {/* CSVダウンロードボタン */}
                                    <a
                                        href={route('admin.histories.pc-smartdevice.export')}
                                        className="inline-flex items-center px-4 py-2 bg-green-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-green-700 focus:bg-green-700 active:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition ease-in-out duration-150 shadow-sm"
                                    >
                                        📥 CSVダウンロード
                                    </a>
                                </div>
                            </div>

                            {/* テーブルエリア */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 border">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申請種別</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">社員番号</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申請者</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">管理番号 / 対象</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ステータス</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">対応日時</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredHistories.length > 0 ? (
                                            filteredHistories.map((item) => {
                                                const userName = item.user?.name || item.user_name || item.applicant_name || '-';
                                                const employeeNumber = item.user?.employee_number || item.applicant_data?.employee_number || '-';
                                                const managementNo = item.hardware?.management_number || item.management_number || item.software?.management_number || '-';
                                                const reqType = item.request_type || item.type || '一般申請';
                                                const status = item.status || '完了';

                                                return (
                                                    <tr key={item.id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {item.id}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                                reqType.includes('返却') ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'
                                                            }`}>
                                                                {reqType}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            {employeeNumber}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            {userName}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                            {managementNo}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                                {status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                            {item.updated_at ? new Date(item.updated_at).toLocaleString() : '-'}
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}