import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function NetworkReturnCreate({ auth, hardwares }) {
    const { data, setData, post, processing, errors } = useForm({
        device_id: '',
    });

    // 選択された管理番号に紐づくハードウェアオブジェクトを取得
    const selectedHardware = hardwares?.find(item => String(item.id) === String(data.device_id));

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('requests.network.return.store'));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ネットワーク廃止（返却）申請" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                    <h1 className="text-2xl font-bold mb-6 text-gray-800">ネットワーク廃止（返却）申請</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* 対象機器の管理番号選択 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                対象機器の管理番号 <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={data.device_id}
                                onChange={(e) => setData('device_id', e.target.value)}
                                className="w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-mono"
                                required
                            >
                                <option value="">-- 管理番号を選択してください --</option>
                                {hardwares && hardwares.map((hardware) => (
                                    <option key={hardware.id} value={hardware.id}>
                                        {hardware.management_number ?? `ID: ${hardware.id}`}
                                    </option>
                                ))}
                            </select>
                            {errors.device_id && <p className="text-red-500 text-xs mt-1">{errors.device_id}</p>}
                        </div>

                        {/* 製品名表示欄 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                製品名
                            </label>
                            <div className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700">
                                {selectedHardware 
                                    ? (selectedHardware.product_name ?? selectedHardware.model ?? '製品名未登録') 
                                    : <span className="text-gray-400">管理番号を選択してください</span>}
                            </div>
                        </div>

                        {/* IPアドレス表示欄 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                IPアドレス
                            </label>
                            <div className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 font-mono">
                                {selectedHardware 
                                    ? (selectedHardware.ip_address ?? selectedHardware.ip ?? 'IPアドレス未登録') 
                                    : <span className="text-gray-400">管理番号を選択してください</span>}
                            </div>
                        </div>

                        {/* ボタンエリア */}
                        <div className="flex items-center justify-end space-x-4">
                            <Link
                                href={route('requests.network.list')}
                                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                            >
                                キャンセル
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition shadow disabled:opacity-50"
                            >
                                廃止（返却）申請を送信する
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}