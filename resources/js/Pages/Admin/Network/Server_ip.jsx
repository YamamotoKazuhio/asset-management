import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Server_ip({ auth, devices, currentCategory }) {
    const { data, setData, post, patch, delete: destroy, reset, errors } = useForm({
        id: '',
        ip_address: '',
        management_number: '',
        product_name: '',
        location: '',
        employee_number: '',
        applicant_name: '',
        department: '',
        category: currentCategory,
        file: null, // インポート用ファイル項目
    });

    // 編集モーダルの表示・非表示ステート
    const [isEditing, setIsEditing] = useState(false);

    // 登録・更新処理の送信ハンドラー
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (data.id) {
            // 既存レコードの更新
            patch(route('admin.network.update', data.id), {
                onSuccess: () => {
                    setIsEditing(false);
                    reset();
                    alert('更新しました。');
                },
            });
        } else {
            // 新規登録
            post(route('admin.network.store'), {
                onSuccess: () => {
                    setIsEditing(false);
                    reset();
                    alert('登録しました。');
                },
            });
        }
    };
    
    // インポート処理
    const handleImport = (e) => {
        e.preventDefault();
        if (!data.file) {
            alert('ファイルを選択してください');
            return;
        }
    
        post(route('admin.network.import'), {
            forceFormData: true,
            onSuccess: () => {
                reset('file');
                alert('インポートが完了しました');
            },
            onError: () => alert('インポートに失敗しました'),
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="SV機器IPアドレス台帳" />
            <div className="p-8">
                <h1 className="text-2xl font-bold mb-6">サーバー用IPアドレス管理台帳</h1>

                {/* カテゴリ切り替え・各種ボタンエリア */}
                <div className="flex flex-wrap gap-4 mb-6 items-center justify-between">
                    <div className="flex gap-4 items-center">
                        <Link 
                            href={route('admin.network.index')} 
                            className="text-blue-600 hover:text-blue-800 underline font-bold"
                        >
                            カテゴリ選択画面へ戻る
                        </Link>
                        <Link href={route('admin.network.index', 'network')} className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300">ネットワーク機器</Link>
                        <Link href={route('admin.network.index', 'firewall')} className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300">FW下の機器</Link>
                    </div>

                    <div className="flex gap-4 items-center">
                        <a 
                            href={route('admin.network.export', { category: currentCategory })} 
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition text-sm"
                        >
                            CSVエクスポート
                        </a>

                        <form onSubmit={handleImport} className="flex gap-2 items-center">
                            <input 
                                type="file" 
                                onChange={(e) => setData('file', e.target.files[0])} 
                                className="text-sm border p-1 rounded bg-white"
                            />
                            <button 
                                type="submit" 
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
                            >
                                インポート
                            </button>
                        </form>
                    </div>
                </div>

                {/* テーブル */}
                <div className="overflow-x-auto bg-white p-4 shadow rounded">
                    <table className="min-w-full text-sm text-left border-collapse">
                        <thead className="bg-gray-100 border-b">
                            <tr>
                                <th className="p-3 border-r">IPアドレス</th>
                                <th className="p-3 border-r">管理番号</th>
                                <th className="p-3 border-r">製品名</th>
                                <th className="p-3 border-r">設置場所</th>
                                <th className="p-3 border-r">社員番号</th>
                                <th className="p-3 border-r">氏名</th>
                                <th className="p-3 border-r">所属</th>
                                <th className="p-3">操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {devices.map((device) => (
                                <tr key={device.ip_address} className="border-b hover:bg-gray-50">
                                    <td className="p-3 border-r font-medium">{device.ip_address}</td>
                                    <td className="p-3 border-r">{device.management_number || '-'}</td>
                                    <td className="p-3 border-r">{device.product_name || device.server_name || '-'}</td>
                                    <td className="p-3 border-r">{device.location || '-'}</td>
                                    <td className="p-3 border-r">{device.employee_number || '-'}</td>
                                    <td className="p-3 border-r">{device.applicant_name || '-'}</td>
                                    <td className="p-3 border-r">{device.department || '-'}</td>
                                    <td className="p-3 whitespace-nowrap">
                                        <button 
                                            onClick={() => { 
                                                setData({
                                                    id: device.id || '',
                                                    ip_address: device.ip_address,
                                                    management_number: device.management_number || '',
                                                    product_name: device.product_name || device.server_name || '',
                                                    location: device.location || '',
                                                    employee_number: device.employee_number || '',
                                                    applicant_name: device.applicant_name || '',
                                                    department: device.department || '',
                                                    category: currentCategory,
                                                    file: null,
                                                }); 
                                                setIsEditing(true); 
                                            }}
                                            className="text-blue-600 hover:underline mr-3 font-medium"
                                        >
                                            {device.is_registered ? '編集' : '登録'}
                                        </button>
                                        {device.is_registered && (
                                            <button 
                                                onClick={() => {
                                                    if (confirm('このレコードを削除しますか？')) {
                                                        destroy(route('admin.network.destroy', device.id));
                                                    }
                                                }} 
                                                className="text-red-600 hover:underline font-medium"
                                            >
                                                削除
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* 編集・登録モーダル */}
                {isEditing && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg">
                            <h3 className="text-lg font-bold mb-4 text-gray-800">
                                {data.id ? 'IPアドレス情報の編集' : 'IPアドレス情報の新規登録'}
                            </h3>
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">IPアドレス</label>
                                    <input 
                                        type="text" 
                                        value={data.ip_address} 
                                        onChange={(e) => setData('ip_address', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-gray-100"
                                        readOnly
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">管理番号</label>
                                    <input 
                                        type="text" 
                                        value={data.management_number} 
                                        onChange={(e) => setData('management_number', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">製品名</label>
                                    <input 
                                        type="text" 
                                        value={data.product_name} 
                                        onChange={(e) => setData('product_name', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">設置場所</label>
                                    <input 
                                        type="text" 
                                        value={data.location} 
                                        onChange={(e) => setData('location', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">社員番号</label>
                                    <input 
                                        type="text" 
                                        value={data.employee_number} 
                                        onChange={(e) => setData('employee_number', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">氏名</label>
                                    <input 
                                        type="text" 
                                        value={data.applicant_name} 
                                        onChange={(e) => setData('applicant_name', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">所属</label>
                                    <input 
                                        type="text" 
                                        value={data.department} 
                                        onChange={(e) => setData('department', e.target.value)}
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    />
                                </div>

                                <div className="flex justify-end gap-2">
                                    <button 
                                        type="button" 
                                        onClick={() => { setIsEditing(false); reset(); }}
                                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400"
                                    >
                                        キャンセル
                                    </button>
                                    <button 
                                        type="submit"
                                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                                    >
                                        保存する
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}