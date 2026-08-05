import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ auth, software }) {
    // フォームの状態管理：既存データを初期値としてセット
    const { data, setData, put, processing, errors } = useForm({
        management_number: software.management_number || '',
        maker: software.maker || '',
        product_name: software.product_name || '',
        version: software.version || '',
        serial_no: software.serial_no || '',
        total_licenses: software.total_licenses || 0,
        used_licenses: software.used_licenses || 0,
        login_id: software.login_id || '',
        password: '', // パスワードは空で初期化（必要に応じて再入力）
        purchase_source: software.purchase_source || '',
        warranty_expiry: software.warranty_expiry || '',
        warranty_contact: software.warranty_contact || '',
    });

    const submit = (e) => {
        e.preventDefault();
        // PUTリクエストで更新処理を実行
        put(route('admin.softwares.update', software.id));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア編集" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-6">ソフトウェア編集</h1>

                    <form onSubmit={submit} className="bg-white p-8 shadow-sm rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                { label: '管理番号', key: 'management_number' },
                                { label: 'メーカー', key: 'maker' },
                                { label: '製品名', key: 'product_name' },
                                { label: 'バージョン', key: 'version' },
                                { label: 'シリアルNo', key: 'serial_no' },
                                { label: '総ライセンス数', key: 'total_licenses', type: 'number' },
                                { label: '使用数', key: 'used_licenses', type: 'number' },
                                { label: 'ログインID', key: 'login_id' },
                                { label: 'パスワード', key: 'password', type: 'password' },
                                { label: '購入先', key: 'purchase_source' },
                                { label: '保守期限', key: 'warranty_expiry', type: 'date' },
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
                                href={route('admin.softwares.index')} 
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