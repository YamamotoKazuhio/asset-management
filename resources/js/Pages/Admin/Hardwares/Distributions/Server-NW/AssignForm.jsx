import React from 'react';
import { useForm, Head } from '@inertiajs/react';

export default function AssignForm({ requestData, availableServers, availableIps }) {
    // フォームの初期値設定
    const { data, setData, patch, processing, errors } = useForm({
        hardware_id: '',
        ip_id: requestData.ip_id || '', // IPアドレスのIDを保持
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        // 実行用ルート（PATCH）へリクエスト送信
        patch(route('admin.distributions.server-nw.process-assignment', requestData.id));
    };

    return (
        <div className="p-6">
            <Head title="サーバー・NW 割り当て" />
            
            <h2 className="text-xl font-bold mb-4">機器およびIPアドレスの割り当て実行</h2>

            <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
                
                {/* 管理番号・対象機器の選択（未設置かつSV始まり） */}
                <div>
                    <label className="block mb-1 font-semibold">
                        管理番号・対象機器を選択 (SV...) <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={data.hardware_id}
                        onChange={(e) => setData('hardware_id', e.target.value)}
                        className="w-full border rounded p-2 bg-white"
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
                    <label className="block mb-1 font-semibold">
                        IPアドレス選択（サーバー用台帳） <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={data.ip_id}
                        onChange={(e) => setData('ip_id', e.target.value)}
                        className="w-full border rounded p-2 bg-white"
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

                {/* 実行・キャンセルボタン */}
                <div className="flex space-x-4 mt-6">
                    <button 
                        type="submit" 
                        disabled={processing}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        実行
                    </button>
                    <a 
                        href={route('admin.distributions.server-nw.index')} 
                        className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                    >
                        キャンセル
                    </a>
                </div>
            </form>
        </div>
    );
}