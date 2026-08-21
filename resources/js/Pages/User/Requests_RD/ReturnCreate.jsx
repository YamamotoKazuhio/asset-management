import React from 'react';
import { Link, useForm, Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function ReturnCreate({ auth, hardwares = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        hardware_id: '',
        reason: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('requests.serverRD_return_store'));
    };

    // hardwares が undefined の場合を考慮して安全に配列として扱う
    const safeHardwares = Array.isArray(hardwares) ? hardwares : [];

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="サーバー 滅却申請" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">サーバー 滅却申請</h1>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <form onSubmit={submit} className="p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">対象サーバー</label>
                                <select
                                    value={data.hardware_id}
                                    onChange={(e) => setData('hardware_id', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                >
                                    <option value="">選択してください</option>
                                    {safeHardwares.map((hw) => (
                                        <option key={hw.id} value={hw.id}>
                                            {hw.management_number} - {hw.manufacturer} {hw.product_name} ({hw.model || 'モデルなし'})
                                        </option>
                                    ))}
                                </select>
                                {errors.hardware_id && <div className="text-red-600 text-sm mt-1">{errors.hardware_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">滅却理由</label>
                                <textarea
                                    value={data.reason}
                                    onChange={(e) => setData('reason', e.target.value)}
                                    rows="4"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    placeholder="滅却理由を入力してください"
                                ></textarea>
                                {errors.reason && <div className="text-red-600 text-sm mt-1">{errors.reason}</div>}
                            </div>

                            <div className="flex items-center justify-end space-x-4">
                                <Link
                                    href={route('requests.server_rd_list')}
                                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 transition"
                                >
                                    キャンセル
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
                                >
                                    申請を送信
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}