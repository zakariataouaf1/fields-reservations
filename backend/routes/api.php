<?php

use App\Http\Controllers\MatchController;
use App\Http\Controllers\MatchMessageController;
use App\Http\Controllers\OwnerDashboardController;
use App\Http\Controllers\PitchController;
use App\Http\Controllers\PlayerProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;


Route::get('/matches/finished', [MatchController::class, 'getFinishedMatches']);
Route::post('/matches/{id}/join', [MatchController::class, 'joinTeam']);
Route::post('/matches/{match_code}/leave', [MatchController::class, 'leaveTeam']);
Route::get('/matches/{id}', [MatchController::class, 'getMatchDetails']);
Route::get('/matches', [MatchController::class, 'getOpenMatches']);
Route::get('/pitches', [PitchController::class, 'getAllPitches']);
Route::get('/pitch/{id}', [PitchController::class, 'show']);
Route::get('/matches_details', [MatchController::class, 'getOpenMatchesAndDetails']);
Route::put('/matches/{match}/settings/update', [MatchController::class, 'updateSettings']);
Route::get('/players/{username}', [PlayerProfileController::class, 'playerOverview']);
Route::post('/players/review/post', [PlayerProfileController::class, 'postReview']);
Route::delete('/players/review/delete/{reviewId}', [PlayerProfileController::class, 'deleteReview']);
Route::put('/players/review/update/{reviewId}', [PlayerProfileController::class, 'updateReview']);
Route::get('/matches/{matchId}/stats', [MatchController::class, 'getStats']);


Route::prefix('matches/{matchId}')->group(function () {
    Route::get('messages', [MatchMessageController::class, 'index']);
    Route::post('messages', [MatchMessageController::class, 'store']);
    Route::delete('messages/{messageId}', [MatchMessageController::class, 'destroy']);
});


Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user()->load("roles");
    });

    Route::get('/owner/dashboard', [OwnerDashboardController::class, 'getOwnerData']);
    Route::put('/owner/dashboard/{pitchId}/update', [PitchController::class, 'update']);
    Route::post('/owner/dashboard/stats/store', [OwnerDashboardController::class, 'storeMatchStats']);
});

require __DIR__ . '/auth.php';
