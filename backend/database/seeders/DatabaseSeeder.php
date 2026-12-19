<?php

namespace Database\Seeders;

use App\Models\ContainerType;
use App\Models\Customer;
use App\Models\Outlet;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $roles = collect([
            ['name' => 'admin', 'label' => 'Business Owner / Admin'],
            ['name' => 'outlet_manager', 'label' => 'Outlet Manager'],
            ['name' => 'operations_staff', 'label' => 'Operations Staff'],
            ['name' => 'customer', 'label' => 'Customer Portal'],
        ])->mapWithKeys(fn ($r) => [$r['name'] => Role::updateOrCreate(['name' => $r['name']], $r)]);

        $hub1 = Outlet::updateOrCreate(['code' => 'RL-HUB-01'], [
            'name' => 'Kalawad Road Hub',
            'address' => 'Near KKV Hall, Rajkot, Gujarat',
            'status' => 'active',
        ]);

        $hub2 = Outlet::updateOrCreate(['code' => 'RL-HUB-02'], [
            'name' => 'Yagnik Road Kitchen',
            'address' => 'Dr. Yagnik Road, Rajkot, Gujarat',
            'status' => 'active',
        ]);

        $admin = User::updateOrCreate(['email' => 'admin@reloop.local'], [
            'role_id' => $roles['admin']->id,
            'name' => 'Nandish Patel',
            'password' => Hash::make('password123'),
            'status' => 'active',
        ]);

        $manager = User::updateOrCreate(['email' => 'manager@reloop.local'], [
            'role_id' => $roles['outlet_manager']->id,
            'name' => 'Het Patel',
            'password' => Hash::make('password123'),
            'status' => 'active',
        ]);
        $manager->outlets()->sync([$hub1->id]);

        $staff = User::updateOrCreate(['email' => 'staff@reloop.local'], [
            'role_id' => $roles['operations_staff']->id,
            'name' => 'Rohan Shah',
            'password' => Hash::make('password123'),
            'status' => 'active',
        ]);
        $staff->outlets()->sync([$hub1->id]);

        $custUser = User::updateOrCreate(['email' => 'customer@reloop.local'], [
            'role_id' => $roles['customer']->id,
            'name' => 'Meera Joshi',
            'password' => Hash::make('password123'),
            'status' => 'active',
        ]);

        Customer::updateOrCreate(['phone' => '9876543210'], [
            'user_id' => $custUser->id,
            'name' => 'Meera Joshi',
            'email' => 'customer@reloop.local',
        ]);

        Customer::updateOrCreate(['phone' => '9825011223'], [
            'name' => 'Dev Patel',
            'email' => 'dev@example.com',
        ]);

        $types = [
            ['name' => 'Curry Box', 'size' => '750 ml', 'deposit_default' => 50.00, 'description' => 'Leak-proof steel-grade meal container'],
            ['name' => 'Soup Bowl', 'size' => '500 ml', 'deposit_default' => 30.00, 'description' => 'Round insulated bowl with snap lid'],
            ['name' => 'Thali Box', 'size' => '1000 ml', 'deposit_default' => 75.00, 'description' => 'Multi-compartment reusable thali box'],
            ['name' => 'Dip Cup', 'size' => '150 ml', 'deposit_default' => 15.00, 'description' => 'Compact chutney & raita cup'],
        ];

        foreach ($types as $t) {
            ContainerType::updateOrCreate(['name' => $t['name']], $t);
        }
    }
}
