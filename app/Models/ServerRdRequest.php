<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServerRdRequest extends Model
{
    use HasFactory;

    protected $table = 'server_rd_requests';

    protected $guarded = ['id'];

    protected $casts = [
        'maintenance_deadline' => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function hardware()
    {
        return $this->belongsTo(Hardware::class);
    }
}