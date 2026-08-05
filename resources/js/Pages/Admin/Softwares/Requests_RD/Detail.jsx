import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Detail({ auth, request }) {
    const statusLabels = {
        pending: "承認待ち",
        return_pending: "返却承認待ち",
        processing: "処理中",
        approved: "承認済み",
        returned: "滅却済み"
    };

    const handleApprove = () => {
        if (request.request_type === 'ソフトウェア登録申請') {
            if (confirm('この登録申請を承認しますか？')) {
                router.patch(route('admin.software-rd-requests.approve-register', request.id));
            }
        } else {
            if (confirm('この滅却申請を承認しますか？')) {
                router.patch(route('admin.software-rd-requests.approve-dispose', request.id));
            }
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="ソフトウェア申請詳細" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <div className="p-6">
                        <h2 className="text-xl font-bold mb-6 border-b pb-2">ソフトウェア申請内容詳細</h2>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">申請ID</p>
                                <p className="font-medium">{request.id}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">ステータス</p>
                                <p className="font-bold text-blue-600">{statusLabels[request.status] || request.status}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">申請種別</p>
                                <p className="font-medium">{request.request_type}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">申請者</p>
                                <p className="font-medium">{request.name} ({request.department}) - 社員番号: {request.employee_number}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">メーカー</p>
                                <p className="font-medium">{request.manufacturer}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">製品名</p>
                                <p className="font-medium">{request.product_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">ライセンスキー</p>
                                <p className="font-medium">{request.license_key || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">ライセンス数</p>
                                <p className="font-medium">{request.license_count || '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">保守期限</p>
                                <p className="font-medium">{request.maintenance_deadline || '-'}</p>
                            </div>
                            {request.reason && (
                                <div className="col-span-2">
                                    <p className="text-sm text-gray-500">滅却理由</p>
                                    <p className="font-medium">{request.reason}</p>
                                </div>
                            )}
                        </div>

                        {/* 操作ボタンエリア */}
                        <div className="mt-8 flex gap-4">
                            {request.status === 'processing' || request.status === 'pending' || request.status === 'return_pending' ? (
                                <button 
                                    onClick={handleApprove}
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                    承認する
                                </button>
                            ) : null}
                            <Link 
                                href={route('admin.software-rd-requests.index')} 
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                            >
                                一覧へ戻る
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}