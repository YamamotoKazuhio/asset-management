import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Top({ auth }) {
    // 管理対象のリスト
    const categories = [
        { name: 'PC管理', type: 'pc' },
        { name: 'スマートデバイス管理', type: 'smartdevice' },
        { name: 'サーバー管理', type: 'server' },
        { name: 'ネットワーク管理', type: 'network' },
    ];

    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title="ハードウェア資産管理台帳" />

            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                {/* 管理者メニューへの戻りリンク */}
                <div className="mb-8">
                    <Link 
                        href={route('admin.dashboard.management')} 
                        className="text-gray-600 hover:text-gray-900 font-medium transition"
                    >
                        管理者の管理項目に戻る
                    </Link>
                </div>

                {/* ページタイトル */}
                <h1 className="text-2xl font-bold mb-8 text-gray-800">ハードウェア資産管理台帳</h1>
                
                {/* カテゴリー別ボタンエリア */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories.map((item) => (
                        <Link 
                            key={item.type} 
                            // パスパラメータとして category を渡すように修正
                            href={route(`admin.hardwares.${item.type}.index`)}
                            className="bg-white shadow-md hover:shadow-lg rounded-lg p-8 flex items-center justify-center text-center text-lg font-semibold text-indigo-700 hover:bg-indigo-50 transition border border-gray-200"
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}