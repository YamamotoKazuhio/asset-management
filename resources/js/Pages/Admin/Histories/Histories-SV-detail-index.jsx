import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function HistoriesSvDetailIndex({ auth, histories = [], title }) {
    const [activeTab, setActiveTab] = useState('登録');
    const [searchQuery, setSearchQuery] = useState('');

    // タブ（登録／滅却）によるフィルタリング
    const filteredHistories = histories.filter(item => {
        const typeStr = String(item.request_type || item.type || '');
        const isDispose = typeStr.includes('滅却') || typeStr.includes('撤去') || typeStr.includes('dispose') || typeStr.includes('removal');
        return activeTab === '滅却' ? isDispose : !isDispose;
    }).filter(item => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        const userName = String(item.user?.name || item.applicant_name || item.user_name || '').toLowerCase();
        const empNum = String(item.employee_number || item.user?.employee_number || '').toLowerCase();
        const mgmtNum = String(item.hardware?.management_number || item.management_number || '').toLowerCase();
        const hwName = String(item.hardware?.product_name || item.product_name || '').toLowerCase();
        
        return userName.includes(query) || empNum.includes(query) || mgmtNum.includes(query) || hwName.includes(query);
    });

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={title || "サーバー・ネットワーク機器 登録・滅却申請 履歴一覧"} />
            
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* 上部ナビゲーション */}
                    <div className="mb-6 flex justify-between items-center">
                        <Link 
                            href={route('admin.distributions.server-nw.detail-index')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                        >
                            サーバー・NW 登録・滅却申請管理へ戻る
                        </Link>
                        <a 
                            href={route('admin.histories.server-nw-detail.export')} 
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm flex items-center gap-2"
                        >
                            📥 CSVエクスポート
                        </a>
                    </div>

                    <div className="mb-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-800">{title || "サーバー・ネットワーク機器 登録・滅却申請 履歴一覧１"}</h1>
                        
                        {/* 検索バー */}
                        <div>
                            <input 
                                type="text"
                                placeholder="社員番号、氏名、管理番号で検索..."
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
                            登録履歴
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
                            滅却履歴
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
                                        <th className="px-4 py-3">社員番号</th>
                                        <th className="px-4 py-3">申請者</th>
                                        <th className="px-4 py-3">管理番号</th>
                                        <th className="px-4 py-3">対象機器</th>
                                        <th className="px-4 py-3">メーカー / モデル</th>
                                        <th className="px-4 py-3">ステータス</th>
                                        <th className="px-4 py-3">更新日時</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredHistories.length > 0 ? (
                                        filteredHistories.map(item => {
                                            const employeeNumber = item.employee_number || item.user?.employee_number || '-';
                                            const userName = item.user?.name || item.applicant_name || item.user_name || '-';
                                            const managementNumber = item.hardware?.management_number || item.management_number || '-';
                                            const hardwareName = item.hardware?.product_name || item.product_name || '-';
                                            const makerModel = `${item.hardware?.manufacturer || item.manufacturer || '-'} / ${item.hardware?.model || item.model || '-'}`;

                                            return (
                                                <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3">{item.id}</td>
                                                    <td className="px-4 py-3 font-medium">{item.request_type || '登録・滅却申請'}</td>
                                                    <td className="px-4 py-3">{employeeNumber}</td>
                                                    <td className="px-4 py-3">{userName}</td>
                                                    <td className="px-4 py-3 font-semibold text-gray-800">{managementNumber}</td>
                                                    <td className="px-4 py-3">{hardwareName}</td>
                                                    <td className="px-4 py-3 text-xs text-gray-600">{makerModel}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="px-2 py-1 rounded text-xs font-bold bg-emerald-100 text-emerald-800">
                                                            {item.status_label || item.status || '完了'}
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
                                            <td colSpan="9" className="text-center py-6 text-gray-500">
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