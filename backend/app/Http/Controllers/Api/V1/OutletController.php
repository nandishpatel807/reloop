<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOutletRequest;
use App\Http\Resources\OutletResource;
use App\Models\Outlet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class OutletController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('viewAny', Outlet::class);

        $query = Outlet::query()->forUserOutlets($request->user());

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('code', 'like', "%{$search}%"));
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        return OutletResource::collection(
            $query->orderBy('name')->paginate($request->integer('per_page', 10))
        );
    }

    public function store(StoreOutletRequest $request)
    {
        Gate::authorize('create', Outlet::class);

        $outlet = Outlet::create($request->validated());

        return (new OutletResource($outlet))->response()->setStatusCode(201);
    }

    public function show(Outlet $outlet)
    {
        Gate::authorize('view', $outlet);

        return new OutletResource($outlet);
    }

    public function update(StoreOutletRequest $request, Outlet $outlet)
    {
        Gate::authorize('update', $outlet);

        $outlet->update($request->validated());

        return new OutletResource($outlet);
    }
}
