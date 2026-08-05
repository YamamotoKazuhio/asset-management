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
        <AuthenticatedLayout auth={auth}>
            <Head title="サーバー／ネットワーク機器 申請編集" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">サーバー／ネットワーク機器 申請編集</h1>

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
                                <option value="">選択してください</option>
                                {users.map((u) => (
                                    <option key={u.id} value={u.id}>{u.name}</option>
                                ))}
                            </select>
                            {errors.user_id && <div className="text-red-500 text-xs mt-1">{errors.user_id}</div>}
                        </div>

                        {/* 申請区分（設置申請／撤去申請など） */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">申請区分</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.request_type}
                                onChange={(e) => setData("request_type", e.target.value)}
                            >
                                <option value="通常">通常</option>
                                <option value="緊急">緊急</option>
                                <option value="設置申請">設置申請</option>
                                <option value="撤去申請">撤去申請</option>
                            </select>
                        </div>

                        {/* 部署 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">利用部署</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.department}
                                onChange={(e) => setData("department", e.target.value)}
                            />
                            {errors.department && <div className="text-red-500 text-xs mt-1">{errors.department}</div>}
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
                            {errors.location && <div className="text-red-500 text-xs mt-1">{errors.location}</div>}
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
                            {errors.category && <div className="text-red-500 text-xs mt-1">{errors.category}</div>}
                        </div>

                        <div className="flex items-center justify-end mt-8 border-t pt-6">
                            <Link
                                href={route("admin.distributions.server-nw.index")}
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