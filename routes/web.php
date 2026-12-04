<?php

use App\Http\Controllers\CourierController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::prefix('courier')->name('courier.')->group(function (): void {
        Route::get('index', [CourierController::class, 'index'])->name('index');
        Route::post('store', [CourierController::class, 'store'])->name('store');
        Route::get('show/{courier:ulid}', [CourierController::class, 'show'])->name('show');
        Route::get('edit/{courier:ulid}', [CourierController::class, 'edit'])->name('edit');
        Route::put('update/{courier:ulid}', [CourierController::class, 'update'])->name('update');
        Route::post('delete/{courier:ulid}', [CourierController::class, 'delete'])->name('delete');
    });

    Route::prefix('api/v1/courier')->name('api.courier.')->group(function (): void {
        Route::get('index', [CourierController::class, 'index'])->name('index');
        Route::post('store', [CourierController::class, 'store'])->name('store');
        Route::put('update/{courier:ulid}', [CourierController::class, 'update'])->name('update');
        Route::post('delete/{courier:ulid}', [CourierController::class, 'delete'])->name('delete');
    });
});

require __DIR__.'/settings.php';
