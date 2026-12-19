<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class UserController extends Controller
{
    public function roles(): JsonResponse
    {
        Gate::authorize('viewAny', User::class);

        return response()->json([
            'data' => Role::orderBy('id')->get(['id', 'name', 'label']),
        ]);
    }

    public function index(Request $request)
    {
        Gate::authorize('viewAny', User::class);

        $query = User::query()->with(['role', 'outlets']);

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }

        if ($role = $request->string('role')->trim()->toString()) {
            $query->whereHas('role', fn ($q) => $q->where('name', $role));
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        return UserResource::collection(
            $query->orderBy('name')->paginate($request->integer('per_page', 10))
        );
    }

    public function store(StoreUserRequest $request)
    {
        Gate::authorize('create', User::class);

        $user = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $role = Role::findOrFail($data['role_id']);

            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'role_id' => $data['role_id'],
                'status' => $data['status'],
            ]);

            if (in_array($role->name, ['outlet_manager', 'operations_staff'], true)) {
                $user->outlets()->sync($data['outlet_ids'] ?? []);
            }

            return $user->load(['role', 'outlets']);
        });

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function show(User $user)
    {
        Gate::authorize('view', $user);

        return new UserResource($user->load(['role', 'outlets']));
    }

    public function update(StoreUserRequest $request, User $user)
    {
        Gate::authorize('update', $user);

        $data = $request->validated();
        $role = Role::findOrFail($data['role_id']);

        if ($request->user()->id === $user->id) {
            if ($data['status'] === 'inactive') {
                return response()->json(['message' => 'You cannot deactivate your own account.'], 422);
            }
            if ($role->name !== 'admin') {
                return response()->json(['message' => 'You cannot remove your own admin role.'], 422);
            }
        }

        $updated = DB::transaction(function () use ($user, $data, $role) {
            $payload = [
                'name' => $data['name'],
                'email' => $data['email'],
                'role_id' => $data['role_id'],
                'status' => $data['status'],
            ];

            if (! empty($data['password'])) {
                $payload['password'] = $data['password'];
            }

            $user->update($payload);

            if (in_array($role->name, ['outlet_manager', 'operations_staff'], true)) {
                $user->outlets()->sync($data['outlet_ids'] ?? []);
            } else {
                $user->outlets()->sync([]);
            }

            return $user->load(['role', 'outlets']);
        });

        return new UserResource($updated);
    }
}
