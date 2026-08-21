import React from 'react';
import { useForm, Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function AssignForm({ auth, requestData, availableServers, availableIps }) {
    // フォームの初期値設定（コントローラー側でバリデーションしている項目やデフォルト値を包含）
    const { data, setData, patch, processing, errors } = useForm({
        hardware_id: '',
        ip_id: requestData.ip_id || '', // IPアドレスのIDを保持
        status: '対応中',               // バックエンド側へ渡すステータス初期値
        target_table: 'network_devices',// 対象テーブル名
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        // 実行用ルート（PATCH）へリクエスト送信
        patch(route('admin.distributions.server-nw.process-assignment', requestData.id));
    };

    const applicantInfo = requestData.applicant_info || {};

    // ステータスの日本語変換マップ
    const statusMap = {
        'pending': '申請中',
        'approved': '承認済み',
        'completed': '完了',
        'returned': '返却済み',
        'rejected': '却下',
        'closed': 'クローズ',
    };

    const rawStatus = requestData.status || 'pending';
    const statusLabel = statusMap[rawStatus] || rawStatus;

    return (
        <AuthenticatedLayout user={auth?.user}>
            <Head title="サーバー・NW 割り当て実行" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    {/* ヘッダータイトル＆戻るボタン */}
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                            サーバー・ネットワーク機器 割り当て実行
                        </h2>
                        <Link
                            href={route('admin.distributions.server-nw.index')}
                            className="inline-flex items-center px-4 py-2 bg-gray-200 border border-transparent rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-300 focus:bg-gray-300 active:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            一覧に戻る
                        </Link>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 space-y-6">
                            
                            {/* 申請情報サマリーカード */}
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-2">
                                <h3 className="text-md font-semibold text-gray-700 border-b pb-2">申請内容確認</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-500">申請ID:</span> {requestData.id}
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500">申請者:</span> {requestData.user?.name || applicantInfo.user_name || '-'}
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500">申請種別:</span> {requestData.type || applicantInfo.category || 'サーバー・NW申請'}
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500">ステータス:</span>{' '}
                                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                            {statusLabel}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* 割り当て実行フォーム */}
                            <form onSubmit={handleSubmit} className="space-y-6">
                                
                                {/* 管理番号・対象機器の選択（未設置かつSV始まり） */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        管理番号・対象機器を選択 (SV...) <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.hardware_id}
                                        onChange={(e) => setData('hardware_id', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm bg-white"
                                        required
                                    >
                                        <option value="">-- 未設置のサーバー機器から選択 --</option>
                                        {availableServers.map((server) => (
                                            <option key={server.id} value={server.id}>
                                                {server.management_number} - {server.product_name || server.server_name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.hardware_id && <div className="text-red-500 text-sm mt-1">{errors.hardware_id}</div>}
                                </div>

                                {/* IPアドレスの選択（サーバー用IPアドレス管理台帳から選択） */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        IPアドレス選択（サーバー用台帳） <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.ip_id}
                                        onChange={(e) => setData('ip_id', e.target.value)}
                                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm text-sm bg-white"
                                        required
                                    >
                                        <option value="">-- IPアドレスを選択してください --</option>
                                        {availableIps.map((ip) => (
                                            <option key={ip.id} value={ip.id}>
                                                {ip.ip_address} {ip.location ? `(${ip.location})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.ip_id && <div className="text-red-500 text-sm mt-1">{errors.ip_id}</div>}
                                </div>

                                {/* アクションボタンエリア */}
                                <div className="flex items-center justify-end space-x-4 pt-4 border-t">
                                    <Link
                                        href={route('admin.distributions.server-nw.index')}
                                        className="inline-flex items-center px-4 py-2 bg-gray-200 border border-transparent rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-300 focus:bg-gray-300 active:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                    >
                                        キャンセル
                                    </Link>
                                    <button 
                                        type="submit" 
                                        disabled={processing}
                                        className="inline-flex items-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 focus:bg-indigo-700 active:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150 disabled:opacity-50 shadow-sm"
                                    >
                                        割り当て実行
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}