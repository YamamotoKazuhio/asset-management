import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { useForm, Head, Link } from "@inertiajs/react";
import { useEffect } from "react";

export default function CreateSoftwareRequest({ auth, allSoftwares = [], mySoftwares = [] }) {
    // フォームの状態管理
    const { data, setData, post, processing } = useForm({
        software_id: '',
        type: 'distribution',
    });

    // 申請タイプが切り替わった時にソフトウェアIDをリセットする
    useEffect(() => {
        setData('software_id', '');
    }, [data.type]);

    // 申請送信処理
    const submit = (e) => {
        e.preventDefault();
        post(route('software-requests.store'));
    };

    // 申請タイプに応じて選択肢を切り替え
    const displaySoftwares = data.type === 'return' ? mySoftwares : allSoftwares;

    return (
        <AuthenticatedLayout 
            user={auth.user}>
            <Head title="ソフトウェア申請" />
            
            <div className="py-12 max-w-3xl mx-auto sm:px-6 lg:px-8">
                <h2 className="text-2xl font-bold mb-6">ソフトウェア申請フォーム</h2>
                <form onSubmit={submit} className="bg-white p-6 shadow sm:rounded-lg">                    
                    {/* 申請タイプ */}
                    <div className="mb-6">
                        <label className="block font-medium mb-2 text-gray-700">申請タイプ</label>
                        <div className="flex gap-6 p-2">
                            <label className="flex items-center cursor-pointer">
                                <input 
                                    type="radio" 
                                    value="distribution" 
                                    checked={data.type === 'distribution'} 
                                    onChange={e => setData('type', e.target.value)} 
                                    className="mr-2"
                                /> 
                                付与申請
                            </label>
                            <label className="flex items-center cursor-pointer">
                                <input 
                                    type="radio" 
                                    value="return" 
                                    checked={data.type === 'return'} 
                                    onChange={e => setData('type', e.target.value)} 
                                    className="mr-2"
                                /> 
                                返却申請
                            </label>
                        </div>
                    </div>

                    {/* ソフトウェア選択 */}
                    <div className="mb-6">
                        <label className="block font-medium mb-2 text-gray-700">
                            {data.type === 'return' ? '返却するソフトウェアを選択' : '付与を希望するソフトウェアを選択'}
                        </label>
                        <select 
                            value={data.software_id}
                            onChange={e => setData('software_id', e.target.value)} 
                            className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm p-2"
                            required
                        >
                            <option value="">選択してください</option>
                            {displaySoftwares.map(s => (
                                <option key={s.id} value={s.id}>{s.product_name}</option>
                            ))}
                        </select>
                        {displaySoftwares.length === 0 && data.type === 'return' && (
                            <p className="text-red-500 text-sm mt-2">現在利用中のソフトウェアがないため、返却申請は行えません。</p>
                        )}
                    </div>

                    {/* 操作ボタン */}
                    <div className="flex items-center justify-end mt-8 border-t pt-6">
                        <Link
                            href={route('software-requests.index')}
                            className="text-gray-600 hover:text-gray-900 mr-6 transition"
                        >
                            キャンセル
                        </Link>

                        <button
                            type="submit"
                            className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                            disabled={processing || !data.software_id}
                        >
                            申請を送信
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}