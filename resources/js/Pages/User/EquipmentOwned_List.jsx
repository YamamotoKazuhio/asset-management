import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ auth, myHardwares }) {
    return (
        <AuthenticatedLayout 
            user={auth.user} >
            <Head title="保有機器一覧" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">保有機器一覧</h1>
                {/* 導線エリア */}
                <div className="mb-8 flex items-center justify-between">
                    {/* 左側のグループ（PC・サーバー申請ボタン） */}
                    <div className="flex items-center gap-4">
                        <Link 
                            href={route('requests.pc_sd_list')} 
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
                        >
                            PC／スマートデバイス配布・返却申請へ
                        </Link>
                        <Link 
                            href={route('requests.server_list')} 
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
                        >
                            サーバー／ネットワーク機器設置・撤去申請へ
                        </Link>
                    </div>

                {/* 右側のグループ（戻るボタン） */}
                <div className="flex items-center">
                    {/* 一般ユーザー（非管理者）のみ表示 */}
                    {auth.user.is_admin !== true && (
                        <Link 
                            href={route("user.dashboard")} 
                            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                        >
                            ハードウェア・ソフトウェア・ネットワーク申請へ戻る
                        </Link>
                    )}
                    {/* 管理者のみ表示 */}
                    {auth.user.is_admin === true && (
                        <Link 
                            href={route('admin.dashboard.request')} 
                            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
                        >
                            マイページ（自身の設定・申請）に戻る
                        </Link>
                    )}
                </div>
                </div>

                {/* 保有機器テーブル */}
                <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">管理番号</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">メーカー</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">製品名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">モデル</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">シリアル番号</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">設置場所</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IPアドレス</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">保守期限</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {myHardwares?.length > 0 ? (
                                myHardwares.map((hw) => (
                                    <tr key={hw.id}>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.management_number}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.manufacturer}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.product_name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.model}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.serial_no}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.location}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.ip_address}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900">{hw.maintenance_deadline}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="px-6 py-4 text-center text-gray-500">
                                        現在保有している機器はありません。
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