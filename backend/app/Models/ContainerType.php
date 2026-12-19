<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContainerType extends Model
{
    protected $fillable = ['name', 'size', 'deposit_default', 'description', 'status'];
}
