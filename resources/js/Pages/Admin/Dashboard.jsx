import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ auth }) {
    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="管理者ダッシュボード" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-8 text-center">管理者ダッシュボード</h1>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* 管理者の管理項目へ */}
                        <Link 
                            href={route('admin.dashboard.management')} 
                            className="bg-white p-8 rounded-xl border-2 border-indigo-200 shadow-md hover:shadow-lg hover:border-indigo-500 transition flex flex-col items-center text-center group"
                        >
                            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-indigo-700 mb-2">管理者の管理項目</h2>
                            <p className="text-sm text-gray-600">ユーザー管理、ハードウェア管理、ソフトウェア管理、<br/>ネットワーク管理を行います。</p>
                        </Link>

                        {/* マイページへ */}
                        <Link 
                            href={route('admin.dashboard.request')} 
                            className="bg-white p-8 rounded-xl border-2 border-green-200 shadow-md hover:shadow-lg hover:border-green-500 transition flex flex-col items-center text-center group"
                        >
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-green-600 group-hover:text-white transition">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-green-700 mb-2">マイページ（自身の設定・申請）</h2>
                            <p className="text-sm text-gray-600">ハードウェア申請、ソフトウェア申請、<br/>ネットワーク申請を行います。</p>
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}