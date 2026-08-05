import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function MyList({ auth, mySoftwares }) {
    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title="利用中ソフトウェア一覧" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">利用中ソフトウェア一覧</h1>
                {/* 導線エリア */}
                <div className="flex justify-between items-center mb-6">
                    {/* ソフトウェア申請へのボタン */}
                    <Link 
                        href={route('software-requests.create')} 
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
                    >
                        ソフトウェア配布・返却申請へ
                    </Link>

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
                </div>

                {/* 利用中ソフトウェアテーブル */}
                <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ソフトウェア名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S/N／license Key</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">付与日</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                        {mySoftwares?.length > 0 ? (
                            mySoftwares.map((sw) => (
                                <tr key={sw.id}>
                                    {/* 1. sw.software.product_name に修正 */}
                                    <td className="px-6 py-4 text-sm text-gray-900">{sw.software?.product_name || '名称不明'}</td>
                
                                    {/* 2. ライセンスキーが Software 側に保存されている場合 */}
                                    <td className="px-6 py-4 text-sm text-gray-900">{sw.software?.serial_no || '-'}</td>
                
                                    {/* 3. 日付表示を修正 */}
                                    <td className="px-6 py-4 text-sm text-gray-900">{sw.assigned_at ? new Date(sw.assigned_at).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" className="px-6 py-4 text-center text-gray-500">
                                    現在利用中のソフトウェアはありません。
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