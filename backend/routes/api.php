<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ContainerTypeController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\OutletController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/roles', [UserController::class, 'roles']);

        Route::apiResource('outlets', OutletController::class)->except(['destroy']);
        Route::apiResource('container-types', ContainerTypeController::class)->except(['destroy']);
        Route::apiResource('users', UserController::class)->except(['destroy']);
        Route::apiResource('customers', CustomerController::class)->except(['destroy']);
    });
});
