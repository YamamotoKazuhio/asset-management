import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ auth, hardware }) {
    // カテゴリー名を 'pc' で固定（必要に応じて動的に取得してください）
    const categoryName = 'smartdevice'; // ここは必要に応じて変更してください

    // フォームの状態管理
    // hardware.current_assignment?.applicant_info から値を取得し、なければ空文字にする
    const { data, setData, put, processing, errors } = useForm({
        category: hardware.category,
        management_number: hardware.management_number || '',
        manufacturer: hardware.manufacturer || '',
        product_name: hardware.product_name || '',
        model: hardware.model || '',
        status: hardware.status || '配布待ち',
        serial_no: hardware.serial_no || '',
        purchase_source: hardware.purchase_source || '',
        maintenance_deadline: hardware.maintenance_deadline || '',
        warranty_contact: hardware.warranty_contact || '',
        // 割当情報
        employee_number: hardware.employee_number || '', 
        user_name: hardware.applicant_name || '',
        department: hardware.department || '',
        location: hardware.location || '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('admin.hardwares.update', hardware.id));
    };

    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title='スマートデバイス編集' />
            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-6">スマートデバイス編集</h1>

                    <form onSubmit={submit} className="bg-white p-8 shadow-sm rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* ハードウェア情報 */}
                            {[
                                { label: '管理番号', key: 'management_number' },
                                { label: 'メーカー', key: 'manufacturer' },
                                { label: '製品名', key: 'product_name' },
                                { label: 'モデル', key: 'model' },
                            ].map((field) => (
                                <div key={field.key}>
                                    <label className="block font-medium text-sm text-gray-700">{field.label}</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data[field.key]}
                                        onChange={(e) => setData(field.key, e.target.value)}
                                    />
                                    {errors[field.key] && <div className="text-red-500 text-xs mt-1">{errors[field.key]}</div>}
                                </div>
                            ))}

                            {/* ステータス */}
                            <div>
                                <label className="block font-medium text-sm text-gray-700">ステータス</label>
                                <select
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                >
                                    <option value="配布待ち">配布待ち</option>
                                    <option value="配布済み">配布済み</option>
                                    <option value="貸出用">貸出用</option>
                                    <option value="修理中">修理中</option>
                                </select>
                            </div>

                            {/* その他項目 */}
                            {[
                                { label: 'シリアルNo', key: 'serial_no' },
                                { label: '購入先', key: 'purchase_source' },
                                { label: '保守期限', key: 'maintenance_deadline', type: 'date' },
                                { label: '保守連絡先', key: 'warranty_contact' },
                            ].map((field) => (
                                <div key={field.key}>
                                    <label className="block font-medium text-sm text-gray-700">{field.label}</label>
                                    <input
                                        type={field.type || 'text'}
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data[field.key]}
                                        onChange={(e) => setData(field.key, e.target.value)}
                                    />
                                    {errors[field.key] && <div className="text-red-500 text-xs mt-1">{errors[field.key]}</div>}
                                </div>
                            ))}

                            {/* 割当情報 */}
                            <div className="md:col-span-2 border-t pt-6 mt-4">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">割当情報</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm text-gray-600">社員番号</label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                            value={data.employee_number}
                                            onChange={(e) => setData('employee_number', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-sm text-gray-700">利用者名</label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                            value={data.user_name}
                                            onChange={(e) => setData('user_name', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-sm text-gray-700">部署</label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                            value={data.department}
                                            onChange={(e) => setData('department', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-medium text-sm text-gray-700">設置場所</label>
                                        <input
                                            type="text"
                                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                                            value={data.location}
                                            onChange={(e) => setData('location', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-4 mt-8">
                            <Link 
                                href={route(`admin.hardwares.${categoryName}.index`)} 
                                className="text-gray-600 hover:text-gray-900"
                            >
                                キャンセル
                            </Link>
                            <button 
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded" 
                                disabled={processing}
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