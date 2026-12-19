<?php

namespace App\Policies;

use App\Models\Outlet;
use App\Models\User;

class OutletPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin', 'outlet_manager', 'operations_staff');
    }

    public function view(User $user, Outlet $outlet): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $user->hasRole('outlet_manager', 'operations_staff')
            && in_array($outlet->id, $user->assignedOutletIds(), true);
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Outlet $outlet): bool
    {
        return $user->isAdmin();
    }
}
