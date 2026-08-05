import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';

export default function Index({ auth, softwares, success }) {
    const { post, setData } = useForm({ file: null });

    const handleImport = (e) => {
        if (!confirm('CSVをインポートしますか？')) return;
        post(route('admin.softwares.import'));
    };

    const deleteSoftware = (id) => {
        if (confirm('本当に削除しますか？')) {
            router.delete(route('admin.softwares.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout 
            user={auth.user} >
            <Head title="ソフトウェア管理" />
            
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">ソフトウェア/ライセンス管理</h1>
                    {/* メッセージ表示 */}
                    {success && (
                        <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">{success}</div>
                    )}

                    <div className="mb-6 flex justify-between items-center">
                        <Link href={route('admin.dashboard.management')} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
                            管理者の管理項目へ戻る
                        </Link>
                        <Link href={route('admin.softwares.create')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                            新規登録
                        </Link>
                    </div>

                    {/* CSV操作エリア */}
                    <div className="flex gap-4 mb-6 bg-white p-4 shadow-sm rounded-lg items-center">
                        <a href={route('admin.softwares.export')} className="bg-green-600 text-white px-4 py-2 rounded text-sm">
                            CSVエクスポート
                        </a>
                        <div className="flex items-center gap-2">
                            <input type="file" onChange={e => setData('file', e.target.files[0])} className="text-sm" />
                            <button onClick={handleImport} className="bg-blue-600 text-white px-4 py-2 rounded text-sm">
                                CSVインポート
                            </button>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-3">管理番号</th>
                                        <th className="px-4 py-3">製品名</th>
                                        <th className="px-4 py-3">Ver</th>
                                        <th className="px-4 py-3">ライセンス(使用/総)</th>
                                        <th className="px-4 py-3">保守期限</th>
                                        <th className="px-4 py-3">操作</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {softwares?.map(s => (
                                        <tr key={s.id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium">
                                                <Link 
                                                    href={route('admin.softwares.show', s.id)} 
                                                    className="text-indigo-600 hover:text-indigo-900 font-bold hover:underline"
                                                >
                                                    {s.management_number}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link 
                                                    href={route('admin.softwares.show', s.id)} 
                                                    className="text-indigo-600 hover:text-indigo-900 font-medium hover:underline"
                                                >
                                                    {s.product_name} ({s.maker})
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3">{s.version}</td>
                                            <td className="px-4 py-3">
                                                <span className={s.used_licenses >= s.total_licenses ? 'text-red-600 font-bold' : ''}>
                                                    {s.used_licenses} / {s.total_licenses}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">{s.warranty_expiry}</td>
                                            <td className="px-4 py-3 flex gap-3">
                                                <Link href={route('admin.softwares.edit', s.id)} className="text-blue-600 hover:underline">
                                                    編集
                                                </Link>
                                                <button onClick={() => deleteSoftware(s.id)} className="text-red-600 hover:underline">
                                                    削除
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}