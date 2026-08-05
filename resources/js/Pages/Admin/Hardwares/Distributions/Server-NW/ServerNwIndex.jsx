import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function ServerNwIndex({ auth, distributions = { data: [] } }) {
    const assignments = distributions.data || [];
    
    // タブの管理 ('register' または 'dispose')
    const [activeTab, setActiveTab] = useState('register');

    const statusMap = {
        pending: { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        '申請受領待ち': { label: "申請受領待ち", color: "bg-yellow-100 text-yellow-800" },
        processing: { label: "対応中", color: "bg-blue-100 text-blue-800" },
        '対応中': { label: "対応中", color: "bg-blue-100 text-blue-800" },
        approval_pending: { label: "承認待ち", color: "bg-purple-100 text-purple-800" },
        '承認待ち': { label: "承認待ち", color: "bg-purple-100 text-purple-800" },
        completed: { label: "完了", color: "bg-green-100 text-green-800" },
        '完了': { label: "完了", color: "bg-green-100 text-green-800" },
        '滅却申請中': { label: "滅却申請中", color: "bg-orange-100 text-orange-800" },
        '滅却完了': { label: "滅却完了", color: "bg-gray-100 text-gray-800" },
        '撤去完了': { label: "撤去完了", color: "bg-gray-100 text-gray-800" },
        return_pending: { label: "滅却申請中", color: "bg-orange-100 text-orange-800" },
        '': { label: "未設定（クリックで滅却完了）", color: "bg-red-100 text-red-800" },
    };

    const checkIfDispose = (a) => {
        const type = a.request_type || '';
        const status = a.status || '';
        let info = {};
        try {
            info = typeof a.applicant_info === 'string' ? JSON.parse(a.applicant_info) : (a.applicant_info || {});
        } catch (e) {
            info = {};
        }
        return type === '滅却申請' 
            || status === 'return_pending' 
            || status === '滅却申請中' 
            || status === '撤去完了' 
            || status === '滅却完了'
            || info.request_type === '滅却申請';
    };

    const handleStatusClick = (a) => {
        const rawStatus = a.status || '';
        const rawLabel = a.status_label || '';
        const isDispose = checkIfDispose(a);

        if (isDispose) {
            if (rawStatus === '滅却完了' || rawStatus === 'completed' || rawStatus === '撤去完了' || rawLabel === '滅却完了' || rawLabel === '完了' || rawLabel === '撤去完了') {
                if (confirm('この滅却完了済みの申請データを削除しますか？')) {
                    router.delete(`/admin/distributions/${a.id}`, {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: () => {
                            setActiveTab('dispose');
                        },
                    });
                }
                return;
            }

            if (confirm('この申請を受領し、対象機器および関連情報を処理（撤去・滅却完了）しますか？')) {
                router.patch(`/admin/distributions/server-nw/${a.id}/dispose-server`, {}, {
                    preserveState: true,
                    preserveScroll: true,
                    onSuccess: () => {
                        setActiveTab('dispose');
                    },
                });
            }
            return;
        }

        if (rawStatus === 'pending' || rawStatus === '申請受領待ち' || rawLabel === '申請受領待ち') {
            router.patch(route('admin.distributions.server-nw.register', a.id));
        } else if (rawStatus === 'processing' || rawStatus === '対応中' || rawLabel === '対応中') {
            if (confirm('この対応中の申請を承認待ち（または完了）の状態へ進めますか？')) {
                router.patch(route('admin.distributions.server-nw.complete', a.id));
            }
        } else if (rawStatus === 'approval_pending' || rawStatus === '承認待ち' || rawLabel === '承認待ち') {
            router.patch(route('admin.distributions.server-nw.complete', a.id));
        } else if (rawStatus === 'completed' || rawStatus === '完了' || rawLabel === '完了' || rawStatus === '対応完了') {
            if (confirm('この完了済み申請データを削除しますか？')) {
                router.delete(route('admin.distributions.destroy', a.id));
            }
        }
    };

    const handleDelete = (id) => {
        if (confirm('本当にこの申請レコードを削除（取り消し）しますか？')) {
            router.delete(route('admin.distributions.destroy', id));
        }
    };

    const registerAssignments = assignments.filter((a) => !checkIfDispose(a));
    const disposeAssignments = assignments.filter((a) => checkIfDispose(a));
    const currentAssignments = activeTab === 'register' ? registerAssignments : disposeAssignments;

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="サーバー・NW機器 申請管理" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold mb-6">サーバー・ネットワーク機器 登録・滅却申請管理</h1>
                
                <div className="mb-6 flex justify-between items-center">
                    <div className="flex space-x-3">
                        <Link 
                            href={route('admin.dashboard.management')} 
                            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 text-sm"
                        >
                            管理者ダッシュボードへ戻る
                        </Link>
                        <Link 
                            href={route('admin.distributions.server-nw.detail-index')} 
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 text-sm font-medium shadow"
                        >
                            サーバー・NW詳細一覧（台帳）へ
                        </Link>
                    </div>

                    <div className="flex space-x-2">
                        <button
                            onClick={() => setActiveTab('register')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                activeTab === 'register'
                                    ? 'bg-indigo-600 text-white shadow'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            登録申請 ({registerAssignments.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('dispose')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                activeTab === 'dispose'
                                    ? 'bg-indigo-600 text-white shadow'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            滅却申請 ({disposeAssignments.length})
                        </button>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {activeTab === 'register' ? '予定管理番号' : '管理番号'}
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">緊急度</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">メーカー</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">製品名</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">モデル</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">シリアル番号</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">保守期限</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">社員番号</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">氏名</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ステータス（クリックで進行）</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentAssignments.map((a) => {
                                    const currentStatusKey = a.status_label || a.status || '';
                                    const badgeStyle = statusMap[a.status]?.color || statusMap[currentStatusKey]?.color || 'bg-red-100 text-red-800';
                                    const displayStatusText = currentStatusKey === '' ? '未設定 (クリックで滅却完了)' : currentStatusKey;

                                    let info = {};
                                    try {
                                        info = typeof a.applicant_info === 'string' ? JSON.parse(a.applicant_info) : (a.applicant_info || {});
                                    } catch (e) {
                                        info = {};
                                    }

                                    const hw = a.hardware || {};
                                    const mgmtNum = activeTab === 'register' 
                                        ? (hw.management_number || a.management_number || '未発番')
                                         : (hw.management_number || a.management_number || info.management_number || '-');
                                    
                                    const urgencyVal = a.urgency || info.urgency || '通常';
                                    const makerVal = hw.manufacturer || a.maker || info.manufacturer || info.maker;
                                    const productNameVal = hw.product_name || a.product_name || info.product_name;
                                    const modelVal = hw.model || a.model || info.model;
                                    const serialVal = hw.serial_no || a.serial_number || info.serial_no || info.serial_number;
                                    
                                    const rawMaint = a.maintenance_deadline || a.maintenance_expiry || hw.maintenance_deadline;
                                    const maintVal = (!rawMaint || rawMaint === '' || rawMaint === '-' || a.status === '滅却完了' || a.status === '撤去完了' || a.status_label === '滅却完了' || a.status_label === '撤去完了') 
                                        ? '-' 
                                        : rawMaint;

                                    const empNum = a.employee_number || info.employee_number || (a.user && a.user.employee_number) || '-';
                                    const userName = a.user_name || (a.user && a.user.name) || info.user_name || '-';

                                    return (
                                        <tr key={a.id}>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">
                                                {mgmtNum && mgmtNum !== '-' ? mgmtNum : '未発番'}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{urgencyVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{makerVal || '-'}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{productNameVal || '-'}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{modelVal || '-'}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{serialVal || '-'}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{maintVal}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{empNum}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">{userName}</td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                <button
                                                    onClick={() => handleStatusClick(a)}
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition hover:opacity-80 ${badgeStyle}`}
                                                    title="クリックして次のステップへ進めます"
                                                >
                                                    {displayStatusText}
                                                </button>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                {activeTab === 'register' && a.status !== 'completed' && a.status !== '完了' && a.status !== '撤去完了' && (
                                                    <>
                                                        <Link 
                                                            href={route('admin.distributions.server-nw.edit', a.id)}
                                                            className="text-blue-600 hover:text-blue-900"
                                                        >
                                                            編集
                                                        </Link>
                                                        <button 
                                                            onClick={() => handleDelete(a.id)} 
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            取り消し
                                                        </button>
                                                    </>
                                                )}
                                                {activeTab === 'dispose' && (
                                                    <button 
                                                        onClick={() => handleDelete(a.id)} 
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        削除
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {currentAssignments.length === 0 && (
                                    <tr>
                                        <td colSpan="11" className="px-6 py-4 text-center text-sm text-gray-500">
                                            {activeTab === 'register' ? '登録申請はありません。' : '滅却申請はありません。'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}