import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Create({ auth, category }) {
    // フォームの初期値
    const { data, setData, post, processing, errors } = useForm({
        category: category, // コントローラーから受け取った値をセット
        management_number: '',
        manufacturer: '',
        product_name: '',
        model: '',
        status: '貸出用',
        serial_no: '',
        purchase_source: '',
        maintenance_deadline: '',
        warranty_contact: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.hardwares.store'));
    };

    // ページタイトルをカテゴリーに応じて変化させる
    const pageTitle = `ネットワーク機器新規登録`;

    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title={pageTitle} />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold mb-6">{pageTitle}</h1>
                    <form onSubmit={submit} className="bg-white p-8 shadow-sm rounded-lg">
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                { label: '管理番号', key: 'management_number' },
                                { label: 'メーカー', key: 'manufacturer' },
                                { label: '製品名', key: 'product_name' },
                                { label: 'モデル', key: 'model' },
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
                                    {errors[field.key] && (
                                        <div className="text-red-500 text-xs mt-1">{errors[field.key]}</div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center justify-end gap-4 mt-8">
                            <Link 
                                href={route(`admin.hardwares.${category}.index`)} 
                                className="text-gray-600 hover:text-gray-900"
                            >
                                キャンセル
                            </Link>
                            <button 
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded" 
                                disabled={processing}
                            >
                                登録する
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}