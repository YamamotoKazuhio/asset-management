import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function DashboardRequest({ auth }) {
    const CategoryBox = ({ title, children }) => (
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">{title}</h3>
            <div className="space-y-4">{children}</div>
        </div>
    );

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="マイページ（自身の設定・申請）" />

            <div className="py-12">
                <div className="max-w-5xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-green-700">マイページ（自身の設定・申請）</h1>
                        <Link href={route('admin.dashboard.index')} className="text-sm text-green-600 hover:underline font-semibold">
                            &larr; ダッシュボード選択に戻る
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <CategoryBox title="ハードウェア申請">
                            <Link href={route('requests.pc_sd_list')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">PC／スマートデバイスの申請</span>
                            </Link>
                            <Link href={route('requests.server_list')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">サーバー／NW機器の設置・撤去申請</span>
                            </Link>
                            <Link href={route('requests.server_rd_list')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">サーバの登録・滅却申請</span>
                            </Link>
                            <Link href={route('requests.pc_sd_my_list')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">保有機器一覧</span>
                            </Link>
                        </CategoryBox>

                        <CategoryBox title="ソフトウェア申請">
                            <Link href={route('software-requests.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">ソフトウェアの利用・返却申請</span>
                            </Link>                            
                            <Link href={route('requests.software_rd_list')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">ソフトウェアの登録・滅却申請</span>
                            </Link>
                            <Link href={route('my_softwares.index')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">利用中ソフトウェア・ライセンス一覧</span>
                            </Link>
                        </CategoryBox>

                        <CategoryBox title="ネットワーク申請">
                            <Link href={route('requests.network.list')} className="block bg-white p-4 rounded shadow hover:shadow-md transition border-l-4 border-green-500">
                                <span className="font-bold text-gray-700">ネットワークの利用・返却申請</span>
                            </Link>
                        </CategoryBox>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}