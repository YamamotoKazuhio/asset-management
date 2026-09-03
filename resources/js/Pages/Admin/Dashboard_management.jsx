import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function DashboardManagement({ auth }) {
    const CategoryBox = ({ title, children }) => (
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">{title}</h3>
            <div className="space-y-4">{children}</div>
        </div>
    );

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="管理者の管理項目" />

            <div className="py-12">
                <div className="max-w-5xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-indigo-700">管理者の管理項目</h1>
                        <Link href={route('admin.dashboard.index')} className="text-sm text-indigo-600 hover:underline font-semibold">
                            &larr; ダッシュボード選択に戻る
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <CategoryBox title="ユーザー管理">
                            <Link href={route('admin.users.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-indigo-500">
                                <span className="font-bold text-gray-700">ユーザー一覧・登録</span>
                            </Link>
                        </CategoryBox>
                        
                        <CategoryBox title="ハードウェア管理">
                            <Link href={route('admin.hardwares.top')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-blue-500">
                                <span className="font-bold text-gray-700">ハードウェア資産管理台帳<br />（PC／スマートデバイス／サーバー／ネットワーク機器）</span>
                            </Link>
                            <Link href={route('admin.distributions.top')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-blue-500">
                                <span className="font-bold text-gray-700">ハードウェア配布・返却申請管理</span>
                            </Link>
                            <Link href={route('admin.distributions.server-nw.detail-index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-blue-500">
                                <span className="font-bold text-gray-700">サーバー登録・滅却申請管理</span>
                            </Link>
                        </CategoryBox>

                        <CategoryBox title="ソフトウェア管理">
                            <Link href={route('admin.softwares.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-purple-500">
                                <span className="font-bold text-gray-700">ソフトウェア/ライセンス管理</span>
                            </Link>
                            <Link href={route('admin.software-rd-requests.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-purple-500">
                                <span className="font-bold text-gray-700">ソフトウェア登録・滅却申請管理</span>
                            </Link>                            
                            <Link href={route('admin.software-management')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-purple-500">
                                <span className="font-bold text-gray-700">ソフトウェア利用・返却申請管理</span>
                            </Link>
                        </CategoryBox>

                        <CategoryBox title="ネットワーク・IPアドレス管理">
                            <Link href={route('admin.network.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-teal-500">
                                <span className="font-bold text-gray-700">IPアドレス管理台帳</span>
                            </Link>
                            <Link href={route('admin.network-requests.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-teal-500">
                                <span className="font-bold text-gray-700">ネットワーク申請管理</span>
                            </Link>
                        </CategoryBox>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}