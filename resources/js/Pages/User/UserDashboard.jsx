import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function UserDashboard({ auth }) {
    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="HW/SW/NW申請" />
            <div className="py-12 max-w-7xl mx-auto sm:px-7 lg:px-8 space-y-6">
                <h1 className="text-2xl font-bold mb-6">ハードウェア・ソフトウェア・ネットワーク申請</h1>   
                
                {/* ハードウェア管理セクション */}
                <div className="bg-white p-6 shadow rounded-lg">
                    <h2 className="text-lg font-bold mb-4 border-b pb-2">ハードウェア申請</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Link 
                            href={route("requests.pc_sd_list")} 
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">PC／スマートデバイス 配布・返却申請</h3>
                            <p className="text-gray-500">PC／スマートデバイスの配布と返却の状況を管理します。</p>
                        </Link>
                        <Link 
                            href={route("requests.server_list")} 
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">サーバー／ネットワーク機器 設置・撤去申請</h3>
                            <p className="text-gray-500">サーバー・ネットワーク機器の設置と撤去を申請します。</p>
                        </Link>
                        <Link 
                            href={route("requests.server_rd_list")} 
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">サーバの登録・滅却申請</h3>
                            <p className="text-gray-500">部門購入したサーバーの登録や滅却の申請します。</p>
                        </Link>                        
                        <Link
                            href={route("requests.pc_sd_my_list")}
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">保有機器一覧</h3>
                            <p className="text-gray-500">自身が保有している機器を確認します。</p>
                        </Link>
                    </div>
                </div>

                {/* ソフトウェア管理セクション */}
                <div className="bg-white p-6 shadow rounded-lg">
                    <h2 className="text-lg font-bold mb-4 border-b pb-2">ソフトウェア申請</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Link
                            href={route("software-requests.index")}
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">ソフトウェア配布・返却申請</h3>
                            <p className="text-gray-500">ソフトの配布・返却申請を行います。</p>
                        </Link>
                        <Link
                            href={route("requests.software_rd_list")}
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">ソフトウェア登録・滅却申請</h3>
                            <p className="text-gray-500">ソフトの登録・滅却申請を行います。</p>
                        </Link>                        
                        <Link
                            href={route("my_softwares.index")}
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">利用中ソフトウェア一覧</h3>
                            <p className="text-gray-500">自身が保有しているソフトを確認します。</p>
                        </Link>
                    </div>
                </div>

                {/* ネットワーク管理セクション */}
                <div className="bg-white p-6 shadow rounded-lg">
                    <h2 className="text-lg font-bold mb-4 border-b pb-2">ネットワーク申請</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Link
                            href={route('requests.network.list')}
                            className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition border-l-4 border-indigo-500">
                            <h3 className="text-xl font-bold mb-2 text-gray-700">ネットワークの利用・返却申請</h3>
                            <p className="text-gray-500">ネットワークの利用・返却申請を行います。</p>
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}