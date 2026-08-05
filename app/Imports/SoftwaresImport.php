<?php

namespace App\Imports;

use App\Models\Software;
use Maatwebsite\Excel\Concerns\ToModel;

class SoftwaresImport implements ToModel
{
    /**
    * @param array $row
    *
    * @return \Illuminate\Database\Eloquent\Model|null
    */
    public function model(array $row)
    {
        return new Software([
            //
        ]);
    }
}
