<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContainerTypeRequest;
use App\Http\Resources\ContainerTypeResource;
use App\Models\ContainerType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ContainerTypeController extends Controller
{
    public function index(Request $request)
    {
        Gate::authorize('viewAny', ContainerType::class);

        $query = ContainerType::query();

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('size', 'like', "%{$search}%"));
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        return ContainerTypeResource::collection(
            $query->orderBy('name')->paginate($request->integer('per_page', 12))
        );
    }

    public function store(StoreContainerTypeRequest $request)
    {
        Gate::authorize('create', ContainerType::class);

        $type = ContainerType::create($request->validated());

        return (new ContainerTypeResource($type))->response()->setStatusCode(201);
    }

    public function show(ContainerType $containerType)
    {
        Gate::authorize('view', $containerType);

        return new ContainerTypeResource($containerType);
    }

    public function update(StoreContainerTypeRequest $request, ContainerType $containerType)
    {
        Gate::authorize('update', $containerType);

        $containerType->update($request->validated());

        return new ContainerTypeResource($containerType);
    }
}
