<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role_id' => $this->role_id,
            'role' => $this->role?->name,
            'role_label' => $this->role?->label,
            'status' => $this->status,
            'outlets' => $this->outlets->map(fn ($o) => [
                'id' => $o->id,
                'name' => $o->name,
                'code' => $o->code,
            ])->values(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
