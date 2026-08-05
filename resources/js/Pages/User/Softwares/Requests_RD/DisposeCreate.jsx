import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, useForm } from "@inertiajs/react";

export default function SoftwareDisposeCreate({ auth, softwares, user }) {
    const { data, setData, post, processing } = useForm({
        request_type: "通常",
        software_id: "",
        employee_number: user.employee_number || "",
        name: user.name || "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("requests.software_return_store"));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア滅却申請" />

            <div className="py-12">
                <div className="max-w-3xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">ソフトウェア滅却申請</h1>
                    <div className="p-6 bg-white border-b border-gray-200 shadow-sm sm:rounded-lg">
                        <form onSubmit={submit}>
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

                            {/* 社員情報 */}
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">社員番号</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-50"
                                        value={data.employee_number}
                                        onChange={(e) => setData("employee_number", e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">氏名</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm bg-gray-50"
                                        value={data.name}
                                        onChange={(e) => setData("name", e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">対象ソフトウェア</label>
                                <select
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                    value={data.software_id}
                                    onChange={(e) => setData("software_id", e.target.value)}
                                    required
                                >
                                    <option value="">ソフトウェアを選択してください</option>
                                    {softwares && softwares.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.manufacturer} - {s.product_name} (ID: {s.id})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end mt-6">
                                <Link
                                    href={route('requests.software_rd_list')}
                                    className="text-gray-600 hover:text-gray-900 mr-4"
                                >
                                    キャンセル
                                </Link>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
                                    disabled={processing}
                                >
                                    滅却申請を送信する
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}