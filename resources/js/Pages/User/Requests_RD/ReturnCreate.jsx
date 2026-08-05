import React, { useState, useEffect } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, useForm } from "@inertiajs/react";

export default function ReturnCreate({ auth, users, myHardwares, allHardwares, isAdmin }) {
    const { data, setData, post, processing } = useForm({
        request_type: "通常",
        category: "server", // サーバー/NW機器用に初期値を設定
        hardware_id: "",
        department: "",
        location: "",
        target_user_id: auth.user.id,
    });

    const [availableHardwares, setAvailableHardwares] = useState([]);

    // サーバーとネットワーク機器のみを対象にフィルタリング
    useEffect(() => {
        const baseList = isAdmin ? allHardwares : myHardwares;
        const filtered = baseList.filter(h => 
            (h.category === 'server' || h.category === 'network') &&
            (isAdmin ? String(h.user_id) === String(data.target_user_id) : true)
        );
        setAvailableHardwares(filtered);
    }, [data.target_user_id, isAdmin, allHardwares, myHardwares]);

    const handleUserChange = (userId) => {
        setData((prev) => ({
            ...prev,
            target_user_id: userId,
            hardware_id: "",
            department: "",
            location: ""
        }));
    };

    const handleHardwareChange = (hardwareId) => {
        const selectedHardware = availableHardwares.find(h => String(h.id) === String(hardwareId));

        setData((prev) => ({
            ...prev,
            hardware_id: hardwareId,
            department: selectedHardware?.department || "",
            location: selectedHardware?.location || ""
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        // サーバー/NW専用の保存用ルートを指定してください
        post(route("admin.requests.server_return_store"));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}>
            <Head title="サーバー滅却申請" />

            <div className="py-12">
                <div className="max-w-3xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">サーバー滅却申請</h1>
                        <div className="p-6 bg-white border-b border-gray-200">
                            <form onSubmit={submit}>
                                {isAdmin && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700">対象ユーザー</label>
                                        <select
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                            onChange={(e) => handleUserChange(e.target.value)}
                                            value={data.target_user_id}
                                        >
                                            <option value="">ユーザーを選択してください</option>
                                            {users && users.map((u) => (
                                                <option key={u.id} value={u.id}>{u.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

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

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700">返却する機器</label>
                                    <select
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                        value={data.hardware_id}
                                        onChange={(e) => handleHardwareChange(e.target.value)}
                                        required
                                    >
                                        <option value="">{availableHardwares.length > 0 ? "機器を選択してください" : "該当する機器がありません"}</option>
                                        {availableHardwares.map((h) => (
                                            <option key={h.id} value={h.id}>
                                                {h.management_number} - {h.product_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">部署</label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full bg-gray-50 border-gray-300 rounded-md shadow-sm text-gray-500 cursor-not-allowed"
                                            value={data.department}
                                            readOnly
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">設置場所</label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full bg-gray-50 border-gray-300 rounded-md shadow-sm text-gray-500 cursor-not-allowed"
                                            value={data.location}
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end mt-6">
                                    <Link
                                        href={route('requests.server_rd_list')}
                                        className="text-gray-600 hover:text-gray-900 mr-4"
                                    >
                                        キャンセル
                                    </Link>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700"
                                        disabled={processing}
                                    >
                                        申請を送信する
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
        </AuthenticatedLayout>
    );
}