import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Prepare({ auth, assignment, hardwares, applicant_info }) {
    const info = applicant_info || {};
    const category = info.category || 'pc';

    const { data, setData, put, processing } = useForm({
        hardware_id: assignment.hardware_id || '',
        employee_number: assignment.user?.employee_number || '',
        applicant_name: assignment.user?.name || info.name || '',
        department: info.department || '',
        location: info.location || '',
    });

    // 「一時保存して一覧に戻る」または「一覧へ戻る」に変更する場合
    const handleSaveAndReturn = (e) => {
        e.preventDefault();
        // 一旦データを更新して一覧画面へ戻る（completeではなくupdateルートなどを使用）
        put(route('admin.distributions.pc-smartdevice.update', assignment.id), {
            onSuccess: () => {
                window.location.href = route('admin.distributions.pc-smartdevice.index');
            }
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="PC-SD申請編集" />
            <div className="py-12 max-w-3xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">PC／スマートデバイス配布：編集画面</h1>
                <form onSubmit={handleSaveAndReturn} className="bg-white p-8 shadow-sm sm:rounded-lg">
                    <h1 className="text-xl font-bold mb-6">配布情報の確認・編集</h1>

                    {/* 対象ハードウェア選択 */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">
                            対象ハードウェア (カテゴリ: {category === 'pc' ? 'PC' : 'スマートデバイス'})
                        </label>
                        <select 
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                            value={data.hardware_id}
                            onChange={e => setData('hardware_id', e.target.value)}
                            required
                        >
                            <option value="">-- 在庫から選択してください --</option>
                            {hardwares.map(h => (
                                <option key={h.id} value={h.id}>
                                    {h.product_name} ({h.serial_number || h.management_number})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 社員情報など */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">社員番号</label>
                            <input type="text" className="mt-1 block w-full border-gray-300 rounded-md" 
                                   value={data.employee_number} onChange={e => setData('employee_number', e.target.value)} required />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700">氏名</label>
                            <input type="text" className="mt-1 block w-full border-gray-300 rounded-md" 
                                   value={data.applicant_name} onChange={e => setData('applicant_name', e.target.value)} required />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">部署</label>
                        <input type="text" className="mt-1 block w-full border-gray-300 rounded-md" 
                               value={data.department} onChange={e => setData('department', e.target.value)} required />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700">設置場所</label>
                        <input type="text" className="mt-1 block w-full border-gray-300 rounded-md" 
                               value={data.location} onChange={e => setData('location', e.target.value)} required />
                    </div>

                    <div className="flex justify-end items-center">
                        <div className="mr-4">
                            <Link 
                                href={route('admin.distributions.pc-smartdevice.index')} 
                                className="text-gray-600 hover:text-gray-900 underline"
                            >
                                キャンセル
                            </Link>   
                        </div>
                        <button type="submit" disabled={processing} 
                                className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700 mr-2">
                            一時保存して一覧に戻る
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}