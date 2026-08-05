<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
{
    Schema::table('requests', function (Blueprint $table) {
        // 既存の外部キー制約を削除（制約名はお使いのDB環境に合わせてください）
        $table->dropForeign(['asset_id']);
        // カラム名を変更
        $table->renameColumn('asset_id', 'software_id');
        // 外部キーをソフトウェアテーブルへ変更（softwareテーブルがある場合）
        $table->foreign('software_id')->references('id')->on('softwares');
    });
}

public function down()
{
    Schema::table('requests', function (Blueprint $table) {
        $table->dropForeign(['software_id']);
        $table->renameColumn('software_id', 'asset_id');
        $table->foreign('asset_id')->references('id')->on('assets');
    });
}
};
