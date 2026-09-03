import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, Link } from '@inertiajs/react';

export default function Index({ auth, currentCategory = null }) {
    const categories = [
        { id: 'network', label: 'ネットワーク機器', desc: 'スイッチ・ルーター等の管理' },
        { id: 'server', label: 'サーバー', desc: 'サーバー機器の管理' },
        { id: 'firewall', label: 'FW下の機器', desc: 'ファイアウォール配下の管理' },
    ];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="IPアドレス管理台帳" />
            
            <div className="max-w-5xl mx-auto p-8">
                {/* 戻るボタン */}
                <div className="mb-8">
                    <Link 
                        href={route('admin.dashboard.management')} 
                        className="inline-flex items-center text-gray-600 hover:text-gray-900 font-medium transition"
                    >
                        <span className="mr-2">←</span> 管理者ダッシュボードへ戻る
                    </Link>
                </div>

                <div className="mb-10">
                    <h1 className="text-3xl font-extrabold text-gray-800">IPアドレス管理台帳</h1>
                    <p className="text-gray-500 mt-2">管理対象の機器カテゴリを選択してください。</p>
                </div>

                {/* 選択カードエリア */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {categories.map((cat) => (
                        <button 
                            key={cat.id}
                            type="button"
                            onClick={() => router.get(route('admin.network.index', cat.id))}
                            className={`group p-6 rounded-2xl border-2 text-left transition-all duration-200 ${
                                currentCategory === cat.id 
                                ? 'bg-blue-50 border-blue-600 shadow-md' 
                                : 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-lg'
                            }`}
                        >
                            <h3 className={`text-xl font-bold mb-2 ${currentCategory === cat.id ? 'text-blue-700' : 'text-gray-800'}`}>
                                {cat.label}
                            </h3>
                            <p className="text-sm text-gray-500">{cat.desc}</p>
                            <div className="mt-4 flex items-center text-sm font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                選択する →
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}