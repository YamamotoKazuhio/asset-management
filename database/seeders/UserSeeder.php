<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
    
        $adminUser = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('Passw0rd!'),
            'employee_number' => '0000000001',
            'is_admin' => true,
        ]);
        $adminUser->assignRole($adminRole);

        User::create([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('Passw0rd!'),
            'employee_number' => '0000000002',
            'is_admin' => false,
        ]);
    }
}