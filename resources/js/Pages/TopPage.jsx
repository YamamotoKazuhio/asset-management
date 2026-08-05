import { Head, Link } from '@inertiajs/react';

export default function TopPage({ auth }) {
    return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-gray-100">
            <Head title="資産管理・ライセンス管理システム" />
            <h1 className="text-3xl font-bold mb-8">資産管理・ライセンス管理システム</h1>
            
            {auth.user ? (
                // ログイン済みの場合、権限で分岐させる
                auth.user.is_admin ? (
                    <Link href={route('admin.dashboard.request')} className="bg-blue-600 text-white px-6 py-2 rounded">
                        管理者ダッシュボードへ
                    </Link>
                ) : (
                    <Link href={route('user.dashboard')} className="bg-green-600 text-white px-6 py-2 rounded">
                        マイページへ
                    </Link>
                )
            ) : (
                <Link href={route('login')} className="bg-gray-800 text-white px-6 py-2 rounded">
                    ログイン画面へ
                </Link>
            )}
        </div>
    );
}