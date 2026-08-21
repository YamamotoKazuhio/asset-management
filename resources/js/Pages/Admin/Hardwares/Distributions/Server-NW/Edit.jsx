import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, Link } from "@inertiajs/react";

export default function Edit({ auth, assignment, users = [] }) {
    const applicantInfo = assignment.applicant_info || {};

    const { data, setData, patch, processing, errors } = useForm({
        user_id: assignment.user_id || "",
        department: applicantInfo.department || assignment.user?.department || "",
        location: applicantInfo.location || assignment.location || "",
        request_type: applicantInfo.request_type || applicantInfo.type || assignment.type || "通常",
        category: applicantInfo.category || assignment.category || "server",
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route("admin.distributions.server-nw.update", assignment.id));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="サーバー／ネットワーク機器 申請編集" />

            <div className="py-12 bg-gray-50 min-h-screen">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* ヘッダーエリア */}
                    <div className="flex justify-between items-center mb-6 px-4 sm:px-0">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                                サーバー／ネットワーク機器 申請編集
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                申請内容の確認および機器・IPアドレス等の割り当て情報を編集します。
                            </p>
                        </div>
                        <Link
                            href={route("admin.distributions.server-nw.index")}
                            className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            ← 一覧に戻る
                        </Link>
                    </div>

                    {/* メインフォームカード */}
                    <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100">
                        <div className="p-6 sm:p-8">
                            <form onSubmit={submit} className="space-y-6">
                                
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    {/* ユーザー選択 */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                                            対象ユーザー <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm py-2.5"
                                            value={data.user_id}
                                            onChange={(e) => setData("user_id", e.target.value)}
                                        >
                                            <option value="">選択してください</option>
                                            {users.map((u) => (
                                                <option key={u.id} value={u.id}>{u.name}</option>
                                            ))}
                                        </select>
                                        {errors.user_id && <p className="text-red-500 text-xs mt-1.5">{errors.user_id}</p>}
                                    </div>

                                    {/* 申請区分（設置申請／撤去申請など） */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                                            申請区分 <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm py-2.5"
                                            value={data.request_type}
                                            onChange={(e) => setData("request_type", e.target.value)}
                                        >
                                            <option value="通常">通常</option>
                                            <option value="緊急">緊急</option>
                                            <option value="設置申請">設置申請</option>
                                            <option value="撤去申請">撤去申請</option>
                                        </select>
                                        {errors.request_type && <p className="text-red-500 text-xs mt-1.5">{errors.request_type}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    {/* 部署 */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                                            利用部署
                                        </label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm py-2.5"
                                            value={data.department}
                                            onChange={(e) => setData("department", e.target.value)}
                                            placeholder="例: システム開発部"
                                        />
                                        {errors.department && <p className="text-red-500 text-xs mt-1.5">{errors.department}</p>}
                                    </div>

                                    {/* 場所 */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1">
                                            設置場所
                                        </label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm py-2.5"
                                            value={data.location}
                                            onChange={(e) => setData("location", e.target.value)}
                                            placeholder="例: 第1サーバー室 ラック#04"
                                        />
                                        {errors.location && <p className="text-red-500 text-xs mt-1.5">{errors.location}</p>}
                                    </div>
                                </div>

                                {/* カテゴリ (サーバー・NW専用) */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        機器カテゴリ <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-lg shadow-sm text-sm py-2.5"
                                        value={data.category}
                                        onChange={(e) => setData("category", e.target.value)}
                                    >
                                        <option value="server">サーバー（外部保存デバイス含む）</option>
                                        <option value="network">ネットワーク機器</option>
                                    </select>
                                    {errors.category && <p className="text-red-500 text-xs mt-1.5">{errors.category}</p>}
                                </div>

                                {/* ボタンアクションエリア */}
                                <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200 mt-8">
                                    <Link
                                        href={route("admin.distributions.server-nw.index")}
                                        className="inline-flex items-center px-4 py-2.5 bg-gray-100 border border-transparent rounded-lg font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-200 active:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition"
                                    >
                                        キャンセル
                                    </Link>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex items-center px-6 py-2.5 bg-indigo-600 border border-transparent rounded-lg font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 active:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition shadow-md disabled:opacity-50"
                                    >
                                        {processing ? '更新中...' : '更新する'}
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}