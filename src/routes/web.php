<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use professionalweb\IntegrationHub\VInterface\Http\Controllers\FlowController;

Route::group(['middleware' => ['web']], static function (): void {
    Route::get('/flows', [FlowController::class, 'index'])->name('InterfaceHub::flow.index');
    Route::match(['GET', 'POST'], '/flows/add', [FlowController::class, 'edit'])->name('InterfaceHub::flow.add');
    Route::match(['GET', 'POST'], '/flows/{id?}', [FlowController::class, 'edit'])->name('InterfaceHub::flow.edit');
    Route::any('/flows/{id}', [FlowController::class, 'delete'])->name('InterfaceHub::flow.delete');
});
