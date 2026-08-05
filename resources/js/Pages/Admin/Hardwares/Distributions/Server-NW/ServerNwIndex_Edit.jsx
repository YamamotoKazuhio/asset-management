import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ServerNwEdit({ auth, assignment }) {
    // applicant_info（文字列またはオブジェクト）を安全にパース・取得
    let applicantInfo = {};
    try {
        applicantInfo = typeof assignment.applicant_info === 'string' 
            ? JSON.parse(assignment.applicant_info) 
            : (assignment.applicant_info || {});
    } catch (e) {
        applicantInfo = {};
    }

    const { data, setData, patch, processing, errors } = useForm({
        request_type: applicantInfo.request_type || assignment.request_type || '',
        employee_number: applicantInfo.employee_number || assignment.employee_number || '',
        manufacturer: applicantInfo.manufacturer || assignment.manufacturer || '',
        product_name: applicantInfo.product_name || assignment.product_name || '',
        model: applicantInfo.model || assignment.model || '',
        serial_no: applicantInfo.serial_no || assignment.serial_number || '',
        maintenance_deadline: applicantInfo.maintenance_deadline || assignment.maintenance_deadline || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(route('admin.distributions.server-nw.update', assignment.id));
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="サーバー・NW機器 申請編集" />
            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">サーバー・ネットワーク機器 申請編集</h1>
                    <Link 
                        href={route('admin.distributions.server-nw.detail-index')} 
                        className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                    >
                        一覧へ戻る
                    </Link>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-4 text-sm mb-6">
                            {/* 申請区分 */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">申請区分</label>
                                <input
                                    type="text"
                                    value={data.request_type}
                                    onChange={e => setData('request_type', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.request_type && <div className="text-red-500 text-xs mt-1">{errors.request_type}</div>}
                            </div>

                            {/* 社員番号 */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">社員番号</label>
                                <input
                                    type="text"
                                    value={data.employee_number}
                                    onChange={e => setData('employee_number', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.employee_number && <div className="text-red-500 text-xs mt-1">{errors.employee_number}</div>}
                            </div>

                            {/* メーカー */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">メーカー</label>
                                <input
                                    type="text"
                                    value={data.manufacturer}
                                    onChange={e => setData('manufacturer', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.manufacturer && <div className="text-red-500 text-xs mt-1">{errors.manufacturer}</div>}
                            </div>

                            {/* 製品名 */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">製品名</label>
                                <input
                                    type="text"
                                    value={data.product_name}
                                    onChange={e => setData('product_name', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.product_name && <div className="text-red-500 text-xs mt-1">{errors.product_name}</div>}
                            </div>

                            {/* モデル */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">モデル</label>
                                <input
                                    type="text"
                                    value={data.model}
                                    onChange={e => setData('model', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.model && <div className="text-red-500 text-xs mt-1">{errors.model}</div>}
                            </div>

                            {/* シリアル番号 */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">シリアル番号</label>
                                <input
                                    type="text"
                                    value={data.serial_no}
                                    onChange={e => setData('serial_no', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.serial_no && <div className="text-red-500 text-xs mt-1">{errors.serial_no}</div>}
                            </div>

                            {/* 保守期限 */}
                            <div>
                                <label className="block font-medium text-gray-700 mb-1">保守期限</label>
                                <input
                                    type="date"
                                    value={data.maintenance_deadline}
                                    onChange={e => setData('maintenance_deadline', e.target.value)}
                                    className="w-full rounded-md border-gray-300 shadow-sm"
                                />
                                {errors.maintenance_deadline && <div className="text-red-500 text-xs mt-1">{errors.maintenance_deadline}</div>}
                            </div>
                        </div>

                        {/* アクションボタン（更新 ＆ キャンセルリンク） */}
                        <div className="flex items-center justify-end space-x-4 mt-6">
                            <Link
                                href={route('admin.distributions.server-nw.detail-index')}
                                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 text-sm"
                            >
                                キャンセル
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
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