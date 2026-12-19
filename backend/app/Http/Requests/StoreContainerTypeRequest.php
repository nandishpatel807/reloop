<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContainerTypeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $typeId = $this->route('container_type')?->id;

        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('container_types', 'name')->ignore($typeId)],
            'size' => ['required', 'string', 'max:40'],
            'deposit_default' => ['required', 'numeric', 'min:0', 'max:99999.99'],
            'description' => ['nullable', 'string', 'max:500'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}
