import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Detail({ auth, request }) {
    
    // ステータスに応じたラベル（一覧画面と共通化するとベストです）
    const statusLabels = {
        pending: "申請受領待ち",
        processing: "処理中",
        approved: "承認済み",
        return_pending: "返却申請中",
        returned: "返却処理済み"
    };

    const handleApprove = () => {
        if (confirm('この申請を承認しますか？')) {
            router.patch(route('admin.software-requests.approve', request.id));
        }
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="SW申請詳細" />

            <div className="py-12 max-w-4xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    <div className="p-6">
                        <h2 className="text-xl font-bold mb-6 border-b pb-2">ソフトウェア配布・返却申請 詳細</h2>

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
                                <p className="text-sm text-gray-500">申請者名</p>
                                <p className="font-medium">{request.user?.name || '不明'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">ソフトウェア名</p>
                                <p className="font-medium">
                                    {request.software ? (
                                        `${request.software.product_name} (${request.software.maker})`
                                    ) : (
                                        '不明'
                                    )}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">申請区分</p>
                                <p className="font-medium capitalize">{request.type}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">申請日時</p>
                                <p className="font-medium">{new Date(request.created_at).toLocaleString()}</p>
                            </div>
                        </div>

                        {/* 操作ボタンエリア */}
                        <div className="mt-8 flex gap-4">
                            {request.status === 'processing' && (
                                <button 
                                    onClick={handleApprove}
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                    承認する
                                </button>
                            )}
                            <Link 
                                href={route('admin.software-management')} 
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