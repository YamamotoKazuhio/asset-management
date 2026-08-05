import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Create({ auth }) {
    const { data, setData, post, processing, errors } = useForm({
        management_number: '', maker: '', product_name: '', version: '',
        serial_no: '', total_licenses: 0, used_licenses: 0, login_id: '',
        password: '', purchase_source: '', warranty_expiry: '', warranty_contact: ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.softwares.store'));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア登録" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold mb-6">ソフトウェア登録</h1>    

<form onSubmit={submit} className="bg-white p-8 shadow rounded">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 基本情報 */}
        <div className="md:col-span-2 border-b pb-2 font-bold">基本情報</div>
        <div>
            <label>管理番号</label>
            <input className="w-full border p-2" value={data.management_number} onChange={e => setData('management_number', e.target.value)} />
        </div>
        <div>
            <label>メーカー</label>
            <input className="w-full border p-2" value={data.maker} onChange={e => setData('maker', e.target.value)} />
        </div>
        <div>
            <label>製品名</label>
            <input className="w-full border p-2" value={data.product_name} onChange={e => setData('product_name', e.target.value)} />
        </div>
        <div>
            <label>バージョン</label>
            <input className="w-full border p-2" value={data.version} onChange={e => setData('version', e.target.value)} />
        </div>

        {/* ライセンス・認証情報 */}
        <div className="md:col-span-2 border-b pb-2 mt-4 font-bold">ライセンス・認証</div>
        <div>
            <label>総ライセンス数</label>
            <input type="number" className="w-full border p-2" value={data.total_licenses} onChange={e => setData('total_licenses', e.target.value)} />
        </div>
        <div>
            <label>使用数</label>
            <input type="number" className="w-full border p-2" value={data.used_licenses} onChange={e => setData('used_licenses', e.target.value)} />
        </div>
        <div>
            <label>ID</label>
            <input className="w-full border p-2" value={data.login_id} onChange={e => setData('login_id', e.target.value)} />
        </div>
        <div>
            <label>Password</label>
            <input type="password" className="w-full border p-2" value={data.password} onChange={e => setData('password', e.target.value)} />
        </div>

        {/* 保守情報 */}
        <div className="md:col-span-2 border-b pb-2 mt-4 font-bold">保守・その他</div>
        <div>
            <label>購入先</label>
            <input className="w-full border p-2" value={data.purchase_source} onChange={e => setData('purchase_source', e.target.value)} />
        </div>
        <div>
            <label>保守期限</label>
            <input type="date" className="w-full border p-2" value={data.warranty_expiry} onChange={e => setData('warranty_expiry', e.target.value)} />
        </div>
        <div className="md:col-span-2">
            <label>保守連絡先</label>
            <input className="w-full border p-2" value={data.warranty_contact} onChange={e => setData('warranty_contact', e.target.value)} />
        </div>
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
            登録する
        </button>
    </div>
</form>
            </div>
        </AuthenticatedLayout>
    );
}