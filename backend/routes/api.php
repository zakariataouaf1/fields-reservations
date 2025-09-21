<?php

use App\Http\Controllers\ChatController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\MatchMessageController;
use App\Http\Controllers\OwnerDashboardController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PitchController;
use App\Http\Controllers\PlayerProfileController;
use App\Http\Controllers\TournamentController;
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
Route::get('/tournaments', [TournamentController::class, 'getUpcomingTournaments']);
Route::get('/tournaments/active', [TournamentController::class, 'getActiveTournaments']);
Route::get('/tournaments/finished', [TournamentController::class, 'getFinishedTournaments']);
Route::get('/tournaments/{id}', [TournamentController::class, 'getTournamentById']);
Route::get('/tournaments/{tournamentId}/brackets', [TournamentController::class, 'getPublicEliminationStageData']);
Route::get('/tournaments/{tournamentId}/groups', [TournamentController::class, 'getPublicGroupStageData']);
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
    Route::get('/owner/dashboard/tournaments/', [OwnerDashboardController::class, 'getAllTournaments']);
    Route::get('/owner/dashboard/tournaments/{tournamentId}', [OwnerDashboardController::class, 'getTournament']);
    Route::post('/owner/dashboard/tournament/create', [OwnerDashboardController::class, 'createTournament']);
    Route::get('/owner/dashboard/group-stage/{tournamentId}', [OwnerDashboardController::class, 'getGroupStageData']);
    Route::post('/owner/dashboard/group-stage/store', [OwnerDashboardController::class, 'storeGroupStageData']);
    Route::post('/owner/dashboard/generate-brackets', [OwnerDashboardController::class, 'generateBrackets']);
    Route::get('/owner/dashboard/elimination-stage/{tournamentId}', [OwnerDashboardController::class, 'getEliminationStageData']);
    Route::post('/owner/dashboard/elimination-stats/store', [OwnerDashboardController::class, 'storeEliminationMatchStats']);
    Route::post('/owner/dashboard/elimination-round/next/{tournamentId}', [OwnerDashboardController::class, 'generateNextEliminationRoundEndpoint']);
    Route::post('/owner/dashboard/elimination-round/reset/{tournamentId}/{roundId}', [OwnerDashboardController::class, 'resetEliminationRound']);
    Route::get('/owner/dashboard/tournament-winner/{tournamentId}', [OwnerDashboardController::class, 'getTournamentWinner']);
    Route::get('/owner/dashboard/tournament-players/{tournamentId}', [OwnerDashboardController::class, 'getTournamentPlayers']);
    Route::post('/owner/dashboard/tournament-player-stats/store', [OwnerDashboardController::class, 'storePlayerStats']);
    Route::get('/owner/dashboard/tournament-teams-players/{tournamentId}', [OwnerDashboardController::class, 'getTournamentTeamsAndPlayers']);
    Route::post('/owner/dashboard/tournament-teams-players/store', [OwnerDashboardController::class, 'storeTournamentTeamsAndPlayers']);
    Route::post('/owner/dashboard/remove-player-from-team', [OwnerDashboardController::class, 'removePlayerFromTeam']);

    Route::post('/matches/book', [MatchController::class, 'book']);
    Route::post('/payments/verify', [PaymentController::class, 'verify']);

    Route::get('/conversations', [ChatController::class, 'getConversations']);
    Route::post('/conversations/start', [ChatController::class, 'startConversation']);
    Route::post('/conversations/{conversationId}/messages', [ChatController::class, 'sendMessage']);
    Route::get('/conversations/{conversationId}/messages', [ChatController::class, 'getMessages']);
});

Route::post('/update-last-seen', [ChatController::class, 'updateLastSeen']);


require __DIR__ . '/auth.php';
