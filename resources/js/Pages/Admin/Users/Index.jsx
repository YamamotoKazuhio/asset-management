import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ auth, users }) {
    const deleteUser = (id) => {
        if (confirm('本当に削除しますか？')) {
            router.delete(route('admin.users.destroy', id));
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ユーザー管理" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <Link 
                            href={route('admin.dashboard.management')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                        >
                            管理者の管理項目へ戻る
                        </Link>
                    </div>
                    <h1 className="text-2xl font-bold mb-6">ユーザー管理</h1>
                    <Link href={route('admin.users.create')} className="bg-blue-600 text-white px-4 py-2 rounded">新規登録</Link>
                    
                    <div className="bg-white mt-6 shadow rounded overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-3">社員番号</th>
                                    <th className="p-3">名前</th>
                                    <th className="p-3">部署</th>
                                    <th className="p-3">Email</th>
                                    <th className="p-3">権限</th>
                                    <th className="p-3">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id} className="border-b">
                                        <td className="p-3">{u.employee_number}</td>
                                        <td className="p-3">{u.name}</td>
                                        <td className="p-3">{u.department}</td>
                                        <td className="p-3">{u.email}</td>
                                        <td className="p-3">
                                            {u.is_admin ? (
                                                <span className="text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded">管理者</span>
                                            ) : (
                                                <span className="text-gray-500">一般</span>
                                            )}
                                        </td>
                                        <td className="p-3 flex gap-2">
                                            <Link href={route('admin.users.edit', u.id)} className="text-blue-600">編集</Link>
                                            <button onClick={() => deleteUser(u.id)} className="text-red-600">削除</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}