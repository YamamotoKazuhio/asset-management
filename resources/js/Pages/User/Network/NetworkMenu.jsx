import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function NetworkMenu({ auth, networkRequests }) {
    
    // 取り消し処理のハンドラー
    const handleCancel = (id) => {
        if (confirm('本当にこの申請を取り消しますか？')) {
            router.delete(route('requests.network.cancel', id), {
                preserveScroll: true,
            });
        }
    };

    // 完了処理のハンドラー（クリックすることで双方の画面から非表示にする）
    const handleComplete = (id) => {
        if (confirm('このネットワーク設定の完了を確認しますか？確認すると一覧から非表示になります。')) {
            router.post(route('requests.network.complete', id), {}, {
                preserveScroll: true,
            });
        }
    };

    // ステータスを日本語に変換する関数
    const translateStatus = (status) => {
        switch (status) {
            case 'pending':
                return '申請受領待ち';
            case 'approved':
                return '承認済み';
            case 'in_progress':
                return '進行中';
            case 'processing':
                return '処理中';
            case 'ip_selected':
                return 'IP選定済み';
            case 'completed':
                return '完了';
            case 'rejected':
                return '却下';
            default:
                return status ?? '申請受領待ち';
        }
    };

    // ステータスに応じたバッジのスタイルを返す関数
    const getStatusBadgeStyle = (status) => {
        switch (status) {
            case 'completed':
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            case 'processing':
            case 'ip_selected':
                return 'bg-blue-100 text-blue-800';
            case 'pending':
            default:
                return 'bg-yellow-100 text-yellow-800';
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}>
            <Head title="NW利用・返却申請" />   
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold mb-6">ネットワーク利用・返却申請メニュー</h1>
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    
                    {/* 新規申請ボタンエリア */}
                    <div className="flex space-x-4">
                        <Link
                            href={route('requests.network.create')}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 shadow"
                        >
                            新規ネットワーク利用申請
                        </Link>
                        <Link
                            href={route('requests.network.return.create')}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                            ネットワーク廃止（返却）申請
                        </Link>
                        {/* 管理者・ユーザー共通のナビゲーション */}
                        {auth.user.is_admin ? (
                            <Link href={route('admin.dashboard.request')} className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition">
                                マイページ（自身の設定・申請）に戻る
                            </Link>
                        ) : (
                            <Link href={route("user.dashboard")} className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition">
                                ハードウェア・ソフトウェア管理へ戻る
                            </Link>
                        )}
                    </div>

                    {/* 申請履歴・一覧表示セクション */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">申請履歴・ステータス一覧</h3>

                        {networkRequests && networkRequests.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申請日</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">申請区分</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">管理番号</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">対象機器</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">接続環境</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">利用IPアドレス</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ステータス</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {networkRequests.map((req) => (
                                            <tr key={req.id}>
                                                {/* 申請日 */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {req.created_at ? new Date(req.created_at).toLocaleDateString() : '-'}
                                                </td>
                                                {/* 申請区分 */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    {req.request_type === 'network_return' ? (
                                                        <span className="text-purple-700 bg-purple-50 px-2 py-1 rounded text-xs font-semibold">廃止（返却）</span>
                                                    ) : (
                                                        <span className="text-blue-700 bg-blue-50 px-2 py-1 rounded text-xs font-semibold">利用申請</span>
                                                    )}
                                                </td>
                                                {/* 管理番号 */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                                                    {req.hardware?.management_number ?? '-'}
                                                </td>
                                                {/* 対象機器 */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {req.hardware?.product_name ?? '不明な機器'}
                                                </td>
                                                {/* 接続環境 */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {req.request_type === 'network_return' 
                                                        ? (req.remark ? `理由: ${req.remark}` : '返却申請')
                                                        : (req.assigned_table === 'server' ? 'サーバー室' : (req.assigned_table === 'firewall' ? 'FW下' : (req.assigned_table ?? 'FW下')))}
                                                </td>
                                                {/* 利用IPアドレス */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                                    {req.assigned_ip ?? req.hardware?.ip_address ?? req.ip_address ?? '-'}
                                                </td>
                                                {/* ステータス */}
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeStyle(req.status)}`}>
                                                        {translateStatus(req.status)}
                                                    </span>
                                                </td>
                                                {/* 操作 */}
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    {req.status === 'pending' && (
                                                        <button
                                                            onClick={() => handleCancel(req.id)}
                                                            className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md text-xs transition"
                                                        >
                                                            取り消し
                                                        </button>
                                                    )}
                                                    {/* 管理者側で処理が完了しステータスが 'completed' になった場合に「完了」ボタンを表示 */}
                                                    {req.status === 'completed' && (
                                                        <button
                                                            onClick={() => handleComplete(req.id)}
                                                            className="text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 px-3 py-1 rounded-md text-xs transition"
                                                        >
                                                            完了
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm">現在、ネットワーク利用・廃止の申請履歴はありません。</p>
                        )}
                    </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}