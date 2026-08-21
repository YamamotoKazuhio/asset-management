import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, useForm, Link } from "@inertiajs/react";

export default function Edit({ auth, assignment, users }) {
    // 申請情報のパース（jsonの場合を考慮）
    const info = typeof assignment.applicant_info === 'string' 
        ? JSON.parse(assignment.applicant_info) 
        : (assignment.applicant_info || {});

    // フォームの初期値設定
    const { data, setData, put, processing, errors } = useForm({
        category: info.category || "",
        department: info.department || "",
        location: info.location || "",
        request_type: assignment.request_type || "通常",
        user_id: assignment.user_id || "",
    });

    const submit = (e) => {
        e.preventDefault();
        // 更新用ルートへ送信 (ルート名は適宜調整してください)
        put(route("requests.pc_sd_update", assignment.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}>
            <Head title="PC/SD申請内容の編集" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="mb-8">
                    <Link
                        href={route("requests.pc_sd_list")}
                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                    >
                        PC／スマートデバイス配布・返却申請一覧に戻る
                    </Link>
                </div>
                <div className="bg-white p-6 shadow rounded-lg">
                    <h1 className="text-2xl font-bold mb-6">PC／スマートデバイス配布・返却申請編集</h1>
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

                        {/* ユーザー選択 */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">対象ユーザー</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.user_id}
                                onChange={(e) => setData("user_id", e.target.value)}
                                required
                            >
                                <option value="">社員を選択してください</option>
                                {users.map((u) => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} (社員番号: {u.employee_number || "未設定"})
                                    </option>
                                ))}
                            </select>
                            {errors.user_id && <div className="text-red-500 text-sm mt-1">{errors.user_id}</div>}
                        </div>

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
                                required
                            />
                        </div>

                        {/* カテゴリ選択 */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700">希望機器カテゴリ</label>
                            <select
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                value={data.category}
                                onChange={(e) => setData("category", e.target.value)}
                                required
                            >
                                <option value="">選択してください</option>
                                <option value="pc">PC</option>
                                <option value="smartdevice">スマートデバイス</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                        >
                            変更を保存する
                        </button>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}