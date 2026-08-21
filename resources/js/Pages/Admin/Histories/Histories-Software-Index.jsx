import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function HistoriesSoftwareIndex({ auth, histories = [] }) {
    const [activeTab, setActiveTab] = useState('distribution');

    // ステータスマップ
    const statusMap = {
        approved: { label: "承認済み・付与完了", color: "bg-green-100 text-green-800" },
        returned: { label: "返却完了", color: "bg-gray-200 text-gray-800" },
        rejected: { label: "却下", color: "bg-red-100 text-red-800" },
    };

    // タブでフィルタリング（配布履歴 / 返却履歴）
    const filteredHistories = histories.filter(item => 
        activeTab === 'distribution' ? item.type === 'distribution' : item.type === 'return'
    );

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア配布・返却申請 履歴一覧" />
            
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">ソフトウェア配布・返却申請 履歴一覧</h1>
                
                <div className="mb-6 flex justify-between items-center">
                    <Link href={route('admin.software-management')} className="text-indigo-600 hover:text-indigo-900 underline">
                        ソフトウェア配布・返却申請管理へ戻る
                    </Link>
                    <a 
                        href={route('admin.histories.software.export')} 
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2"
                    >
                        📥 CSVエクスポート
                    </a>
                </div>

                {/* タブ切り替え */}
                <div className="flex border-b mb-6">
                    <button 
                        className={`px-6 py-2 ${activeTab === 'distribution' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('distribution')}
                    >
                        配布申請履歴
                    </button>
                    <button 
                        className={`px-6 py-2 ${activeTab === 'return' ? 'border-b-2 border-indigo-500 font-bold' : 'text-gray-500'}`}
                        onClick={() => setActiveTab('return')}
                    >
                        返却申請履歴
                    </button>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請日時</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">申請者</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ソフトウェア名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ステータス</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">処理完了日時</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredHistories.length > 0 ? (
                                filteredHistories.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-6 py-4 text-sm text-gray-500">{item.created_at}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.user?.name || '-'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            {item.software?.product_name || '不明'} ({item.software?.maker || '-'})
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusMap[item.status]?.color || 'bg-gray-100'}`}>
                                                {statusMap[item.status]?.label || item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{item.updated_at}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                                        履歴データはありません。
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}