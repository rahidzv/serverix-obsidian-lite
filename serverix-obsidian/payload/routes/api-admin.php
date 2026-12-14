<?php

use Illuminate\Support\Facades\Route;
use Pterodactyl\Http\Controllers\Api\Admin\ThemeSettingsController;

Route::get('/theme', [ThemeSettingsController::class, 'index'])->name('api.admin.theme');
Route::post('/theme', [ThemeSettingsController::class, 'update']);
Route::post('/theme/logo', [ThemeSettingsController::class, 'logo']);
Route::delete('/theme', [ThemeSettingsController::class, 'destroy']);
