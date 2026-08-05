import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, Link } from "@inertiajs/react";

export default function Edit({ auth, assignment, users }) {
    const { data, setData, put, processing, errors } = useForm({
        user_id: assignment.user_id || "",
        department: assignment.applicant_data?.department || "",
        location: assignment.applicant_data?.location || "",
        request_type: assignment.request_type || "通常",
        category: assignment.applicant_data?.category || "",
    });

    const submit = (e) => {
        e.preventDefault();
        put(route("requests.update", assignment.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}>
            <Head title="設置・撤去申請 編集" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">サーバー・NW機器設置・撤去申請 編集</h1>
                <div className="bg-white p-6 shadow rounded-lg">
                    <form onSubmit={submit}>
                        {/* ユーザー選択 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">対象ユーザー</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.user_id}
                                onChange={(e) => setData("user_id", e.target.value)}
                            >
                                {users.map((u) => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* 申請区分 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">申請区分</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.request_type}
                                onChange={(e) => setData("request_type", e.target.value)}
                            >
                                <option value="通常">通常</option>
                                <option value="緊急">緊急</option>
                            </select>
                        </div>

                        {/* 部署 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">部署</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.department}
                                onChange={(e) => setData("department", e.target.value)}
                            />
                        </div>

                        {/* 場所 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">設置場所</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.location}
                                onChange={(e) => setData("location", e.target.value)}
                            />
                        </div>

                        {/* カテゴリ (サーバー・NW専用) */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700">機器カテゴリ</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.category}
                                onChange={(e) => setData("category", e.target.value)}
                            >
                                <option value="server">サーバー（外部保存デバイス含む）</option>
                                <option value="network">ネットワーク機器</option>
                            </select>
                        </div>
                             <div className="flex items-center justify-end mt-8 border-t pt-6">
                                <Link
                                href={route("requests.server_list")}
                                className="text-gray-600 hover:text-gray-900 mr-6 transition"
                            >
                                キャンセル
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
                            >
                                更新する
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}