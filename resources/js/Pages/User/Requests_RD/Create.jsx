import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function ServerRegisterCreate({ auth }) {
    const { data, setData, post, processing, errors } = useForm({
        manufacturer: '',
        product_name: '',
        model: '',
        serial_no: '',
        maintenance_deadline: '',
        request_type: '通常', // 初期値：通常
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('requests.server_register_store'));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="サーバー登録申請" />

            <div className="py-12 max-w-3xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white p-6 shadow-sm sm:rounded-lg">
                    <h2 className="text-xl font-bold mb-6">サーバー登録申請</h2>

                    <form onSubmit={submit} className="space-y-4">
                        {/* ▼ 緊急度の選択項目 ▼ */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">緊急度</label>
                            <select
                                value={data.request_type}
                                onChange={(e) => setData('request_type', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                required
                            >
                                <option value="通常">通常</option>
                                <option value="緊急">緊急</option>
                            </select>
                            {errors.request_type && <div className="text-red-500 text-xs mt-1">{errors.request_type}</div>}
                        </div>
                        {/* ▲ ここまで追加 ▲ */}

                        <div>
                            <label className="block text-sm font-medium text-gray-700">メーカー</label>
                            <input
                                type="text"
                                value={data.manufacturer}
                                onChange={(e) => setData('manufacturer', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                required
                            />
                            {errors.manufacturer && <div className="text-red-500 text-xs mt-1">{errors.manufacturer}</div>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">製品名</label>
                            <input
                                type="text"
                                value={data.product_name}
                                onChange={(e) => setData('product_name', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                required
                            />
                            {errors.product_name && <div className="text-red-500 text-xs mt-1">{errors.product_name}</div>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">モデル</label>
                            <input
                                type="text"
                                value={data.model}
                                onChange={(e) => setData('model', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">シリアル番号</label>
                            <input
                                type="text"
                                value={data.serial_no}
                                onChange={(e) => setData('serial_no', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">保守期限</label>
                            <input
                                type="date"
                                value={data.maintenance_deadline}
                                onChange={(e) => setData('maintenance_deadline', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                            />
                        </div>

                        <div className="flex items-center justify-end space-x-4 pt-4">
                            <Link
                                href={route('requests.server_rd_list')}
                                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 text-sm"
                            >
                                キャンセル
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm font-semibold"
                            >
                                登録申請する
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}