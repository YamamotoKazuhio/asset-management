import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Top({ auth }) {
    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="申請・配布管理トップ" />
            
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <Link 
                            href={route('admin.dashboard.management')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                        >
                            管理者の管理項目へ戻る
                        </Link>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-6">ハードウェア配布・返却申請管理</h1>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* PC／スマートデバイス側 */}
                                <div className="border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition bg-gray-50 flex flex-col justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-800 mb-2">PC／スマートデバイス配布・返却管理</h2>
                                        <p className="text-sm text-gray-600 mb-4">
                                            エンドユーザーからのPCおよびスマートデバイスの配布・返却申請の確認やステータス管理を行います。
                                        </p>
                                    </div>
                                    <Link
                                        href={route('admin.distributions.pc-smartdevice.index')}
                                        className="inline-block text-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-medium"
                                    >
                                        管理画面へ移動 →
                                    </Link>
                                </div>

                                {/* サーバー／ネットワーク機器側（修正済） */}
                                <div className="border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition bg-gray-50 flex flex-col justify-between">
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-800 mb-2">サーバー／ネットワーク機器 設置・撤去申請管理</h2>
                                        <p className="text-sm text-gray-600 mb-4">
                                            サーバー、ネットワーク機器、ファイアウォールなどの設置・撤去申請の確認と、IPアドレスの台帳紐付けを行います。
                                        </p>
                                    </div>
                                    <Link
                                        href={route('admin.distributions.server-nw.index')}
                                        className="inline-block text-center bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 font-medium"
                                    >
                                        管理画面へ移動 →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}