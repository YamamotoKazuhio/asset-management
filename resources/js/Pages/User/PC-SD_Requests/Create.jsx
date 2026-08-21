import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, Link } from "@inertiajs/react";

export default function Create({ auth, users, isAdmin }) {
    const { data, setData, post, processing, errors } = useForm({
        category: "",
        department: "",
        location: "",
        request_type: "通常",
        user_id: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("requests.store"));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="PC-SmartDevice配布申請" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">PC／スマートデバイス配布申請</h1>
                <div className="mb-8">
                    <Link
                        href={route("requests.pc_sd_my_list")}
                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                    >
                        &larr; 保有機器一覧に戻る
                    </Link>
                </div>
                <div className="bg-white p-6 shadow rounded-lg">
                    <h1 className="text-2xl font-bold mb-6">新規申請</h1>
                    <form onSubmit={submit}>
                        {/* 申請区分選択 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">申請区分</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.request_type}
                                onChange={(e) => setData("request_type", e.target.value)}
                            >
                                <option value="通常">通常申請</option>
                                <option value="緊急">緊急申請</option>
                            </select>
                        </div>

                        {/* 対象ユーザー選択（管理者の場合のみ表示） */}
                        {isAdmin && (
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">対象ユーザー</label>
                                <select
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                    value={data.user_id}
                                    onChange={(e) => setData("user_id", e.target.value)}
                                    required={isAdmin}
                                >
                                    <option value="">社員を選択してください</option>
                                    {users?.map((u) => (
                                        <option key={u.id} value={u.id}>
                                            {u.name} (社員番号: {u.employee_number || "未設定"})
                                        </option>
                                    ))}
                                </select>
                                {errors.user_id && <div className="text-red-500 text-sm mt-1">{errors.user_id}</div>}
                            </div>
                        )}

                        {/* 部署入力 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">利用部署</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.department}
                                onChange={(e) => setData("department", e.target.value)}
                                required
                            />
                        </div>

                        {/* 場所入力 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">設置場所</label>
                            <input
                                type="text"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.location}
                                onChange={(e) => setData("location", e.target.value)}
                                placeholder="例：本社 3F 営業部エリア"
                                required
                            />
                        </div>

                        {/* カテゴリ選択 */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700">希望機器カテゴリ</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.category}
                                onChange={(e) => setData("category", e.target.value)}
                                required
                            >
                                <option value="">選択してください</option>
                                <option value="pc">PC</option>
                                <option value="smartdevice">スマートデバイス</option>
                            </select>
                            {errors.category && <div className="text-red-500 text-sm mt-1">{errors.category}</div>}
                        </div>
                        
                        <div className="flex items-center">
                            <Link href={route("requests.pc_sd_list")} className="text-gray-600 hover:text-gray-900 mr-4">キャンセル</Link>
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