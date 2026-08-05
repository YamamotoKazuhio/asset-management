import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function NetworkRegisterCreate({ auth, servers, userPcs, firewallIpList, serverIpList }) {
    // useFormを使ったフォームデータの管理
    const { data, setData, post, processing, errors } = useForm({
        device_type: 'pc', // 'pc' または 'server'
        device_id: '',
        network_env: 'FW下', // PC初期選択のため最初は 'FW下'
        ip_address: '',
        reason: '',
    });

    // 機器種別（device_type）が変更されたときの処理
    const handleDeviceTypeChange = (e) => {
        const type = e.target.value;
        setData(data => ({
            ...data,
            device_type: type,
            device_id: '', // 機器選択をリセット
            network_env: type === 'pc' ? 'FW下' : ''
        }));
    };

    // 現在選択されている機器のリストを取得
    const currentList = data.device_type === 'pc' ? userPcs : servers;

    // 現在選択されている機器オブジェクトを取得
    const selectedDevice = currentList?.find(item => String(item.id) === String(data.device_id));

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('requests.network.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}>
            <Head title="NW利用申請" />  
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">       
                <h1 className="text-2xl font-bold mb-6">ネットワーク利用申請</h1>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                        
                        <form onSubmit={handleSubmit} className="space-y-6">
                            
                            {/* 1. 機器種別の選択 */}
                            <div>
                                <label className="block font-medium text-sm text-gray-700">対象機器の種別</label>
                                <select
                                    value={data.device_type}
                                    onChange={handleDeviceTypeChange}
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="pc">PC</option>
                                    <option value="server">サーバー</option>
                                </select>
                                {errors.device_type && <div className="text-red-500 text-sm mt-1">{errors.device_type}</div>}
                            </div>

                            {/* 2. 管理番号の選択 ＆ 機器名表示 */}
                            <div>
                                <label className="block font-medium text-sm text-gray-700">管理番号</label>
                                <select
                                    value={data.device_id}
                                    onChange={(e) => setData('device_id', e.target.value)}
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 font-mono"
                                >
                                    <option value="">-- 管理番号を選択してください --</option>
                                    {data.device_type === 'pc' ? (
                                        userPcs && userPcs.length > 0 ? (
                                            userPcs.map((pc) => (
                                                <option key={pc.id} value={pc.id}>
                                                    {pc.management_number ?? `ID: ${pc.id}`}
                                                </option>
                                            ))
                                        ) : (
                                            <option disabled value="">利用可能なPCがありません</option>
                                        )
                                    ) : (
                                        servers && servers.length > 0 ? (
                                            servers.map((server) => (
                                                <option key={server.id} value={server.id}>
                                                    {server.management_number ?? `ID: ${server.id}`}
                                                </option>
                                            ))
                                        ) : (
                                            <option disabled value="">登録サーバーがありません</option>
                                        )
                                    )}
                                </select>

                                {/* 選択された管理番号に対応する対象機器の名前を表示 */}
                                <div className="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-md border border-gray-200">
                                    <span className="font-semibold text-gray-700">対象機器：</span>
                                    {selectedDevice 
                                        ? (selectedDevice.product_name || selectedDevice.model || '機器名未登録') 
                                        : <span className="text-gray-400">管理番号を選択してください</span>}
                                </div>

                                {errors.device_id && <div className="text-red-500 text-sm mt-1">{errors.device_id}</div>}
                            </div>

                            {/* 3. ネットワーク環境・IP選択 */}
                            <div>
                                <label className="block font-medium text-sm text-gray-700">接続ネットワーク環境</label>
                                
                                <div className="mt-2 space-y-2">
                                    <label className="inline-flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={data.device_type === 'pc' ? true : (data.network_env === 'FW下')}
                                            disabled={data.device_type === 'pc'} // PC選択時はチェックを外せないように無効化
                                            onChange={(e) => setData('network_env', e.target.checked ? 'FW下' : '')}
                                            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 disabled:opacity-50"
                                        />
                                        <span className={`ml-2 text-sm ${data.device_type === 'pc' ? 'text-gray-500' : 'text-gray-700'}`}>
                                            FW下での利用 {data.device_type === 'pc' && '（PCは固定となります）'}
                                        </span>
                                    </label>
                                </div>

                                {errors.network_env && <div className="text-red-500 text-sm mt-1">{errors.network_env}</div>}
                            </div>

                            {/* ボタンエリア */}
                            <div className="flex items-center justify-end space-x-4">
                                <Link
                                    href={route('requests.network.list')}
                                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                                >
                                    キャンセル
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                                >
                                    申請を送信する
                                </button>
                            </div>

                        </form>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}