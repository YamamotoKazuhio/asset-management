import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Edit({ auth, user }) {
    // データの受け取りを確認し、存在しない場合は空文字を入れる
    const { data, setData, put, processing, errors } = useForm({
        name: user?.name || '',
        email: user?.email || '',
        department: user?.department || '',
        employee_number: user?.employee_number || '',
        is_admin: !!user?.is_admin,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('admin.users.update', user.id));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ユーザー編集" />
            <div className="py-12 max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-6">ユーザー編集</h1>
                <form onSubmit={submit} className="bg-white p-8 shadow rounded">
                    {/* 各入力項目 */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">社員番号</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.employee_number} onChange={e => setData('employee_number', e.target.value)} />
                    </div>

                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">名前</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.name} onChange={e => setData('name', e.target.value)} />
                    </div>

                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">部署</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.department} onChange={e => setData('department', e.target.value)} />
                    </div>

                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">Email</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.email} onChange={e => setData('email', e.target.value)} />
                    </div>

                    <div className="mb-4 p-4 bg-gray-50 rounded-md border border-gray-200">
                        <p className="text-sm text-gray-500 mb-2">※パスワード変更時のみ入力</p>
                        <input type="password" placeholder="新しいパスワード" className="w-full mb-2 border-gray-300 rounded-md" onChange={e => setData('password', e.target.value)} />
                        <input type="password" placeholder="確認用" className="w-full border-gray-300 rounded-md" onChange={e => setData('password_confirmation', e.target.value)} />
                    </div>

                    <div className="mb-8">
                        <label className="flex items-center">
                            <input type="checkbox" checked={data.is_admin} onChange={e => setData('is_admin', e.target.checked)} />
                            <span className="ml-2">管理者権限を付与する</span>
                        </label>
                    </div>
                    <div className="flex gap-4">
                    <button 
                        type="submit" 
                        disabled={processing} 
                        className={`px-6 py-2 rounded text-white ${processing ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        {processing ? '更新中...' : '更新する'}
                    </button>
                    <Link 
                        href={route('admin.users.index')} 
                        className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
                    >
                        キャンセル
                    </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}