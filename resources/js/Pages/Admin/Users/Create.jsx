import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm,Link } from '@inertiajs/react';

export default function Create({ auth }) {
    const { data, setData, post, processing, errors } = useForm({
        employee_number: '',
        name: '',
        department: '',
        email: '',
        password: '',
        password_confirmation: '',
        is_admin: false
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.users.store'));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ユーザー新規作成" />
            <div className="py-12 max-w-2xl mx-auto">
               <h1 className="text-2xl font-bold mb-6">ユーザー新規登録</h1>
                <form onSubmit={submit} className="bg-white p-8 shadow rounded">
                    {/* 社員番号 */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">社員番号</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.employee_number} onChange={e => setData('employee_number', e.target.value)} />
                        {errors.employee_number && <p className="text-red-500 text-sm">{errors.employee_number}</p>}
                    </div>

                    {/* 名前 */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">名前</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.name} onChange={e => setData('name', e.target.value)} />
                    </div>

                    {/* 部署 */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">部署</label>
                        <input className="w-full border-gray-300 rounded-md mt-1" value={data.department} onChange={e => setData('department', e.target.value)} />
                    </div>

                    {/* Email */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">Email</label>
                        <input type="email" className="w-full border-gray-300 rounded-md mt-1" value={data.email} onChange={e => setData('email', e.target.value)} />
                        {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                    </div>

                    {/* パスワード */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">パスワード</label>
                        <input type="password" className="w-full border-gray-300 rounded-md mt-1" value={data.password} onChange={e => setData('password', e.target.value)} />
                    </div>

                    {/* パスワード再入力 */}
                    <div className="mb-4">
                        <label className="block font-medium text-gray-700">パスワード（確認用）</label>
                        <input type="password" className="w-full border-gray-300 rounded-md mt-1" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} />
                        {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                    </div>

                    {/* 権限 */}
                    <div className="mb-8">
                        <label className="flex items-center">
                            <input 
                                type="checkbox" 
                                checked={data.is_admin}
                                onChange={e => setData('is_admin', e.target.checked)}
                                className="rounded border-gray-300 text-blue-600 shadow-sm"
                            />
                            <span className="ml-2 font-medium text-gray-700">管理者権限を付与する</span>
                        </label>
                    </div>
                    <div className="flex gap-4">
                        <button type="submit" disabled={processing} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">保存</button>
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