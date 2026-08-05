import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";

export default function Show({ auth, software }) {
    // ライセンス総数分の配列を作成
    const licenseSlots = Array.from({ length: software.total_licenses }, (_, i) => i);

    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title={`ライセンス利用状況 - ${software.product_name}`} />
            
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div className="mb-6 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-900">
                        製品名：{software.product_name} ({software.maker}) - 全{software.total_licenses}ライセンス
                    </h1>
                    <Link 
                        href={route('admin.softwares.index')} 
                        className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
                    >
                        一覧へ戻る
                    </Link>
                </div>
                
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">番号</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">社員番号</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">氏名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">付与日</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {licenseSlots.map((index) => {
                                // インデックスを使って履歴を割り当て
                                const assignment = software.assignments[index];
                                return (
                                    <tr key={index} className={assignment ? "bg-white" : "bg-gray-50"}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                                            #{index + 1}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {assignment ? assignment.user?.employee_number : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {assignment ? assignment.user?.name : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {assignment ? new Date(assignment.assigned_at || assignment.created_at).toLocaleDateString() : '-'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}