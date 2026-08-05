import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function SoftwareRegisterCreate({ auth, user }) {
    const { data, setData, post, processing, errors } = useForm({
        request_type: '通常',
        manufacturer: '',
        product_name: '',
        version: '',
        serial_no: '',         // シリアルNo
        license_key: '',
        license_count: '',
        login_id: '',          // ID
        password: '',          // Password
        purchase_source: '',   // 購入先
        maintenance_deadline: '',
        warranty_contact: '',  // 保守連絡先
        employee_number: user.employee_number || '',
        name: user.name || '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('requests.software_register_store'));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア登録申請" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white p-8 shadow-sm sm:rounded-lg">
                    <h2 className="text-xl font-bold mb-6">ソフトウェア登録申請</h2>

                    <form onSubmit={submit} className="space-y-6">
                        {/* 申請区分（緊急度） */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">申請区分</label>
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

                        {/* 社員情報 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">社員番号</label>
                                <input
                                    type="text"
                                    value={data.employee_number}
                                    onChange={(e) => setData('employee_number', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50"
                                    required
                                />
                                {errors.employee_number && <div className="text-red-500 text-xs mt-1">{errors.employee_number}</div>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">氏名</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50"
                                    required
                                />
                                {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                            </div>
                        </div>

                        {/* 基本情報 */}
                        <div className="border-b pb-2 font-bold text-gray-700 mt-6">基本情報</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                <label className="block text-sm font-medium text-gray-700">バージョン</label>
                                <input
                                    type="text"
                                    value={data.version}
                                    onChange={(e) => setData('version', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.version && <div className="text-red-500 text-xs mt-1">{errors.version}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">シリアルNo</label>
                                <input
                                    type="text"
                                    value={data.serial_no}
                                    onChange={(e) => setData('serial_no', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.serial_no && <div className="text-red-500 text-xs mt-1">{errors.serial_no}</div>}
                            </div>
                        </div>

                        {/* ライセンス・認証情報 */}
                        <div className="border-b pb-2 font-bold text-gray-700 mt-6">ライセンス・認証</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">ライセンスキー</label>
                                <input
                                    type="text"
                                    value={data.license_key}
                                    onChange={(e) => setData('license_key', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.license_key && <div className="text-red-500 text-xs mt-1">{errors.license_key}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">ライセンス数</label>
                                <input
                                    type="number"
                                    value={data.license_count}
                                    onChange={(e) => setData('license_count', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.license_count && <div className="text-red-500 text-xs mt-1">{errors.license_count}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">ID</label>
                                <input
                                    type="text"
                                    value={data.login_id}
                                    onChange={(e) => setData('login_id', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.login_id && <div className="text-red-500 text-xs mt-1">{errors.login_id}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Password</label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                            </div>
                        </div>

                        {/* 保守・その他 */}
                        <div className="border-b pb-2 font-bold text-gray-700 mt-6">保守・その他</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">購入先</label>
                                <input
                                    type="text"
                                    value={data.purchase_source}
                                    onChange={(e) => setData('purchase_source', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.purchase_source && <div className="text-red-500 text-xs mt-1">{errors.purchase_source}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">保守期限</label>
                                <input
                                    type="date"
                                    value={data.maintenance_deadline}
                                    onChange={(e) => setData('maintenance_deadline', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.maintenance_deadline && <div className="text-red-500 text-xs mt-1">{errors.maintenance_deadline}</div>}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">保守連絡先</label>
                                <input
                                    type="text"
                                    value={data.warranty_contact}
                                    onChange={(e) => setData('warranty_contact', e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.warranty_contact && <div className="text-red-500 text-xs mt-1">{errors.warranty_contact}</div>}
                            </div>
                        </div>

                        <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                            <Link
                                href={route('requests.software_rd_list')}
                                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 text-sm font-medium"
                            >
                                キャンセル
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 text-sm font-semibold"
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