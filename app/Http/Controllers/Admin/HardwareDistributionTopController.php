<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;

class HardwareDistributionTopController extends Controller
{
    /**
     * ハードウェア配布・返却管理のトップページを表示
     */
    public function top()
    {
        return Inertia::render('Admin/Hardwares/Distributions/top/Top');
    }
}