<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\LetterController;

// Route::inertia('/', 'welcome')->name('home');
Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('letters.index')
        : redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return redirect()->route('letters.index');
    })->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::get('/letters', [LetterController::class, 'index'])
        ->name('letters.index');

    Route::post('/letters', [LetterController::class, 'store'])
        ->name('letters.store');

    Route::get('/letters/{letter}/edit', [LetterController::class, 'edit'])
    ->name('letters.edit');

    Route::patch('/letters/{letter}', [LetterController::class, 'update'])
        ->name('letters.update');

    Route::get('/letters/{letter}/preview', [LetterController::class, 'preview'])
    ->name('letters.preview');
    Route::patch('/letters/{letter}/publication', [LetterController::class, 'publication'])
    ->name('letters.publication');
});
Route::get('/l/{token}', [LetterController::class, 'showPublished'])
    ->name('letters.public');



require __DIR__.'/settings.php';
