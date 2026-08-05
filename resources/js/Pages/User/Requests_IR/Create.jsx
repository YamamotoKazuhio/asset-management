import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, Link } from "@inertiajs/react";

export default function Create({ auth }) {
    const { data, setData, post, processing, errors } = useForm({
        category: "",
        department: "",
        location: "",
        request_type: "通常",
        user_id: auth.user.id, // デフォルトでログインユーザーIDをセット
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("requests.server_store"));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
        >
            <Head title="機器設置申請" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">ハードウェア新規設置申請</h1>
                <div className="bg-white p-6 shadow rounded-lg">
                    <form onSubmit={submit}>
                        {/* 申請区分選択 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">申請区分</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.request_type}
                                onChange={(e) => setData("request_type", e.target.value)}
                            >
                                <option value="通常">通常申請</option>
                                <option value="緊急">緊急申請</option>
                            </select>
                            {errors.request_type && <div className="text-red-500 text-sm mt-1">{errors.request_type}</div>}
                        </div>

                        {/* 部署入力 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">利用部署</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.department}
                                onChange={(e) => setData("department", e.target.value)}
                                required
                            />
                            {errors.department && <div className="text-red-500 text-sm mt-1">{errors.department}</div>}
                        </div>

                        {/* 場所入力 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">設置場所</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.location}
                                onChange={(e) => setData("location", e.target.value)}
                                placeholder="例：サーバールーム Aラック"
                                required
                            />
                            {errors.location && <div className="text-red-500 text-sm mt-1">{errors.location}</div>}
                        </div>

                        {/* カテゴリ選択（サーバー/NW機器専用） */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700">希望機器カテゴリ</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.category}
                                onChange={(e) => setData("category", e.target.value)}
                                required
                            >
                                <option value="">選択してください</option>
                                <option value="server">サーバー（外部保存デバイス含む）</option>
                                <option value="network">ネットワーク機器</option>
                            </select>
                            {errors.category && <div className="text-red-500 text-sm mt-1">{errors.category}</div>}
                        </div>

                        <div className="flex items-center justify-end mt-6">
                            <Link
                                href={route('requests.server_list')}
                                className="text-gray-600 hover:text-gray-900 mr-4"
                            >
                                キャンセル
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                            >
                                申請を送信する
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}