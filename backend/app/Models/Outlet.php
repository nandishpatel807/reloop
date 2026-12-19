<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Outlet extends Model
{
    protected $fillable = ['name', 'code', 'address', 'status'];

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_outlets');
    }

    public function scopeForUserOutlets(Builder $query, User $user): Builder
    {
        if ($user->isAdmin()) {
            return $query;
        }

        return $query->whereIn('outlets.id', $user->assignedOutletIds());
    }
}
