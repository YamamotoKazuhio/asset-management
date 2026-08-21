import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function HistoriesSoftwareRdIndex({ auth, histories = [], title }) {
    const [activeTab, setActiveTab] = useState('登録');
    const [searchQuery, setSearchQuery] = useState('');

    const statusMap = {
        pending: { label: "承認待ち", color: "bg-yellow-100 text-yellow-800" },
        return_pending: { label: "返却承認待ち", color: "bg-yellow-100 text-yellow-800" },
        processing: { label: "処理中", color: "bg-blue-100 text-blue-800" },
        approved: { label: "承認済み・登録完了", color: "bg-green-100 text-green-800" },
        returned: { label: "滅却済み", color: "bg-gray-200 text-gray-800" },
    };

    // タブ（登録申請／滅却申請）によるフィルタリング
    const filteredHistories = histories.filter(item => {
        const typeStr = String(item.request_type || '');
        const isDispose = typeStr.includes('滅却') || typeStr.includes('dispose');
        return activeTab === '滅却' ? isDispose : !isDispose;
    }).filter(item => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        const userName = String(item.user?.name || item.name || '').toLowerCase();
        const empNum = String(item.employee_number || item.user?.employee_number || '').toLowerCase();
        const productName = String(item.product_name || '').toLowerCase();
        const manufacturer = String(item.manufacturer || '').toLowerCase();
        
        return userName.includes(query) || empNum.includes(query) || productName.includes(query) || manufacturer.includes(query);
    });

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={title || "ソフトウェア登録・滅却申請管理 履歴一覧"} />
            
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* 上部ナビゲーション */}
                    <div className="mb-6 flex justify-between items-center">
                        <Link 
                            href={route('admin.software-rd-requests.index')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                        >
                            ソフトウェア登録・滅却申請管理へ戻る
                        </Link>
                        <a 
                            href={route('admin.histories.software-rd.export')} 
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2"
                        >
                            📥 CSVエクスポート
                        </a>
                    </div>

                    <div className="mb-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-800">{title || "ソフトウェア登録・滅却申請管理 履歴一覧"}</h1>
                        
                        {/* 検索バー */}
                        <div>
                            <input 
                                type="text"
                                placeholder="申請者名、メーカー、製品名で検索..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border border-gray-300 rounded px-3 py-1.5 text-sm w-72 bg-white"
                            />
                        </div>
                    </div>

                    {/* タブ切り替え */}
                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('登録')}
                            className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === '登録'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            登録申請履歴
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('滅却')}
                            className={`py-2 px-6 font-medium text-sm border-b-2 transition-colors ${
                                activeTab === '滅却'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            滅却申請履歴
                        </button>
                    </div>

                    {/* テーブル表示 */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3">申請ID</th>
                                        <th className="px-4 py-3">申請種別</th>
                                        <th className="px-4 py-3">申請者</th>
                                        <th className="px-4 py-3">メーカー / 製品名</th>
                                        <th className="px-4 py-3">バージョン</th>
                                        <th className="px-4 py-3">ステータス</th>
                                        <th className="px-4 py-3">更新日時</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredHistories.length > 0 ? (
                                        filteredHistories.map(item => {
                                            const userName = item.user?.name || item.name || '-';
                                            const dept = item.department ? `(${item.department})` : '';
                                            const makerProduct = `${item.manufacturer || '-'} / ${item.product_name || '-'}`;

                                            return (
                                                <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3">{item.id}</td>
                                                    <td className="px-4 py-3 font-medium">{item.request_type || '-'}</td>
                                                    <td className="px-4 py-3">{userName} {dept}</td>
                                                    <td className="px-4 py-3 font-semibold text-gray-800">{makerProduct}</td>
                                                    <td className="px-4 py-3">{item.version || '-'}</td>
                                                    <td className="px-4 py-3">
                                                        {/* item.status_label を優先して表示するように変更 */}
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${statusMap[item.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                                                            {item.status_label || statusMap[item.status]?.label || item.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-gray-600">
                                                        {item.updated_at ? new Date(item.updated_at).toLocaleString() : '-'}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="text-center py-6 text-gray-500">
                                                該当する履歴データはありません。
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}