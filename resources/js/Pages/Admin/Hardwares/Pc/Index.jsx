import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ auth, hardwares, pageTitle, category, filters }) {
    // 検索フォーム・ページネーションの状態管理（初期値はバックエンドから渡されたプロパティまたはデフォルト）
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');
    const [perPage, setPerPage] = useState(filters?.per_page || '30');

    const { post, setData } = useForm({ file: null });

    const handleImport = (e) => {
        post(route('admin.hardwares.import'));
    };

    const deleteHardware = (id) => {
        if (confirm('本当に削除しますか？')) {
            router.delete(route('admin.hardwares.destroy', id));
        }
    };

    // 検索・表示件数変更の適用関数
    const handleSearch = (e) => {
        e?.preventDefault();
        router.get(
            route(`admin.hardwares.${category}.index`),
            { search: searchQuery, per_page: perPage },
            { preserveState: true, replace: true }
        );
    };

    // 表示件数変更時
    const handlePerPageChange = (e) => {
        const newPerPage = e.target.value;
        setPerPage(newPerPage);
        router.get(
            route(`admin.hardwares.${category}.index`),
            { search: searchQuery, per_page: newPerPage },
            { preserveState: true, replace: true }
        );
    };

    // ステータスの色分け定義
    const statusColors = {
        '配布待ち': 'bg-yellow-100 text-yellow-800',
        '配布済み': 'bg-blue-100 text-blue-800',
        '貸出用': 'bg-green-100 text-green-800',
        '修理中': 'bg-red-100 text-red-800',
        '利用中': 'bg-blue-100 text-blue-800',
    };

    return (
        <AuthenticatedLayout 
            user={auth.user} >
            <Head title={pageTitle} />
            
            <div className="py-12">
                <div className="max-w-[96%] mx-auto">
                    <div className="mb-6 flex items-center gap-4">
                        <Link 
                            href={route('admin.hardwares.top')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                        >
                            ハードウェア管理トップページへ戻る
                        </Link>
                        <Link 
                            href={route('admin.dashboard.management')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                        >
                            管理者の管理項目へ戻る
                        </Link>
                    </div>
                    
                    <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                        <div className="flex gap-4">
                            <a href={route('admin.hardwares.export')} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                                CSVエクスポート
                            </a>
                            <div className="flex items-center gap-2">
                                <input type="file" onChange={e => setData('file', e.target.files[0])} className="text-sm border p-1 rounded bg-white" />
                                <button onClick={handleImport} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                                    CSVインポート
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <Link
                                href={route(`admin.hardwares.${category}.create`)} 
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                新規登録
                            </Link>
                        </div>
                    </div>

                    <div className="mb-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-800">{pageTitle}</h1>
                    </div>

                    {/* 1. 検索画面・表示件数フィルターエリア */}
                    <div className="bg-white p-4 shadow-sm sm:rounded-lg mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="管理番号、メーカー、製品名、シリアル等で検索..."
                                className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-80 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <button type="submit" className="bg-gray-700 text-white px-4 py-2 rounded text-sm hover:bg-gray-800">
                                検索
                            </button>
                            {searchQuery && (
                                <button 
                                    type="button" 
                                    onClick={() => { setSearchQuery(''); router.get(route(`admin.hardwares.${category}.index`), { per_page: perPage }, { preserveState: true }); }}
                                    className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm hover:bg-gray-300"
                                >
                                    クリア
                                </button>
                            )}
                        </form>

                        {/* 2. 10行 / 30行 / 50行 切り替え */}
                        <div className="flex items-center gap-2 text-sm text-gray-600 w-full sm:w-auto justify-end">
                            <span>表示件数:</span>
                            <select 
                                value={perPage} 
                                onChange={handlePerPageChange}
                                className="border border-gray-300 rounded px-2 py-1 text-sm focus:ring-blue-500 focus:border-blue-500 bg-white"
                            >
                                <option value="10">10件</option>
                                <option value="30">30件</option>
                                <option value="50">50件</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        {/* overflow-x-auto により、画面幅が狭い場合は横スクロールで1行表示を維持します */}
                        <div className="p-6 text-gray-900 overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3 whitespace-nowrap">管理番号</th>
                                        <th className="px-4 py-3 whitespace-nowrap">ステータス</th>
                                        <th className="px-4 py-3 whitespace-nowrap">メーカー</th>
                                        <th className="px-4 py-3 whitespace-nowrap">製品名</th>
                                        <th className="px-4 py-3 whitespace-nowrap">モデル</th>
                                        <th className="px-4 py-3 whitespace-nowrap">シリアル番号</th>
                                        <th className="px-4 py-3 whitespace-nowrap">保守期限</th>
                                        <th className="px-4 py-3 whitespace-nowrap">社員番号</th>
                                        <th className="px-4 py-3 whitespace-nowrap">利用者</th>
                                        <th className="px-4 py-3 whitespace-nowrap">部署</th>
                                        <th className="px-4 py-3 whitespace-nowrap">設置場所</th>
                                        <th className="px-4 py-3 whitespace-nowrap">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hardwares.data && hardwares.data.length > 0 ? (
                                        hardwares.data.map(h => {
                                            // 優先順位を見直し、リレーションや別項目から確実に値が拾えるように調整
                                            const employeeNumber = h.employee_number || h.user?.employee_number || h.currentAssignment?.applicant_info?.employee_number || '-';
                                            const applicantName = h.applicant_name || h.user?.name || h.currentAssignment?.user?.name || h.currentAssignment?.applicant_info?.name || '-';
                                            const department = h.department || h.user?.department || h.currentAssignment?.user?.department || h.currentAssignment?.applicant_info?.department || '-';
                                            const location = h.location || h.user?.location || h.currentAssignment?.user?.location || h.currentAssignment?.location || h.currentAssignment?.applicant_info?.location || '-';

                                            return (
                                                <tr key={h.id} className="bg-white border-b hover:bg-gray-50">
                                                    <td className="px-4 py-3 font-medium whitespace-nowrap">{h.management_number}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${statusColors[h.status] || 'bg-gray-100'}`}>
                                                            {h.status || '未設定'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{h.manufacturer}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{h.product_name}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{h.model}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{h.serial_no}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{h.maintenance_deadline}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{employeeNumber}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{applicantName}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{department}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap">{location}</td>

                                                    <td className="px-4 py-3 whitespace-nowrap flex gap-3">
                                                        <Link
                                                            href={route(`admin.hardwares.${category}.edit`, h.id)}
                                                            className="text-blue-600 hover:text-blue-900"   
                                                        >
                                                            編集
                                                        </Link>
                                                        <button
                                                            onClick={() => deleteHardware(h.id)}
                                                            className="text-red-600 hover:text-red-900" 
                                                        >
                                                            削除
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="12" className="text-center py-6 text-gray-500">
                                                該当するハードウェアが見つかりません。
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            {/* 3. ページネーション（次ページ・前ページリンク） */}
                            {hardwares.links && hardwares.links.length > 3 && (
                                <div className="mt-6 flex flex-wrap justify-center gap-1">
                                    {hardwares.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            preserveState
                                            className={`px-3 py-1 border rounded text-sm ${
                                                link.active 
                                                    ? 'bg-blue-600 text-white border-blue-600' 
                                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                            } ${!link.url ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}