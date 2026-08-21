import React from 'react';
import { useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';

export default function DisposeCreate({ auth, hardwares }) {
    const { data, setData, post, processing, errors } = useForm({
        hardware_id: '',
        reason: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('requests.server.dispose.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">サーバー滅却申請</h2>}
        >
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 text-gray-900">
                        <form onSubmit={submit} className="space-y-6">
                            {/* 対象サーバー選択 */}
                            <div>
                                <InputLabel htmlFor="hardware_id" value="滅却対象サーバー（運用中）" />
                                <select
                                    id="hardware_id"
                                    value={data.hardware_id}
                                    onChange={(e) => setData('hardware_id', e.target.value)}
                                    className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                >
                                    <option value="">サーバーを選択してください</option>
                                    {hardwares.map((hardware) => (
                                        <option key={hardware.id} value={hardware.id}>
                                            管理番号: {hardware.management_number} / 製品名: {hardware.product_name} （設置場所: {hardware.location || '-'}）
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.hardware_id} className="mt-2" />
                            </div>

                            {/* 滅却理由 */}
                            <div>
                                <InputLabel htmlFor="reason" value="滅却理由" />
                                <textarea
                                    id="reason"
                                    value={data.reason}
                                    onChange={(e) => setData('reason', e.target.value)}
                                    rows="4"
                                    className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    placeholder="滅却・廃棄に至った理由を詳細に入力してください。"
                                ></textarea>
                                <InputError message={errors.reason} className="mt-2" />
                            </div>

                            {/* 送信ボタン */}
                            <div className="flex items-center justify-end mt-4">
                                <PrimaryButton className="ml-4" disabled={processing}>
                                    滅却申請を送信
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}