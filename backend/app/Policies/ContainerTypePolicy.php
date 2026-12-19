<?php

namespace App\Policies;

use App\Models\ContainerType;
use App\Models\User;

class ContainerTypePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin', 'outlet_manager', 'operations_staff');
    }

    public function view(User $user, ContainerType $containerType): bool
    {
        return $this->viewAny($user);
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin', 'outlet_manager');
    }

    public function update(User $user, ContainerType $containerType): bool
    {
        return $user->hasRole('admin', 'outlet_manager');
    }
}
