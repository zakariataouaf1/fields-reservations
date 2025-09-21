<?php

namespace App\Http\Controllers;

use App\Models\Matche;
use App\Models\PlayerReview;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PlayerProfileController extends Controller
{
    public function playerOverview($username)
    {
        // Fetch user details by username
        $user = User::where('username', $username)->first();

        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

        // Get all user matches with necessary details (ordered by date desc)
        $matches = DB::table('matches')
            ->join('match_players', 'matches.id', '=', 'match_players.match_id')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->leftJoin('match_results', 'matches.id', '=', 'match_results.match_id')
            ->leftJoin('player_stats', function ($join) use ($user) {
                $join->on('matches.id', '=', 'player_stats.match_id')
                    ->where('player_stats.player_id', '=', $user->id);
            })
            ->where('match_players.player_id', $user->id)
            ->where('matches.match_status', 'completed')
            ->select(
                'matches.id as match_id',
                'matches.match_date',
                'matches.match_code',
                'pitches.name as pitch_name',
                'match_players.team as user_team',
                'match_results.team_a_score',
                'match_results.team_b_score',
                'match_results.result',
                'player_stats.goals',
                'player_stats.assists'
            )
            ->orderBy('matches.match_date', 'desc')
            ->get()
            ->map(function ($match) {
                // Determine if user won this match
                $userWon = false;
                if ($match->result) {
                    if ($match->user_team === 'A' && $match->result === 'team_a_win') {
                        $userWon = true;
                    } elseif ($match->user_team === 'B' && $match->result === 'team_b_win') {
                        $userWon = true;
                    }
                }

                return [
                    'match_id' => $match->match_id,
                    'match_code' => $match->match_code,
                    'match_date' => $match->match_date,
                    'pitch_name' => $match->pitch_name,
                    'goals' => $match->goals ?? 0,
                    'assists' => $match->assists ?? 0,
                    'user_won' => $userWon
                ];
            });

        // Get all achievements with user's achievement status
        $achievements = DB::table('achievements')
            ->leftJoin('user_achievements', function ($join) use ($user) {
                $join->on('achievements.id', '=', 'user_achievements.achievement_id')
                    ->where('user_achievements.user_id', '=', $user->id);
            })
            ->select(
                'achievements.id',
                'achievements.name',
                'achievements.photo',
                'achievements.description',
                'user_achievements.achieved_at',
                DB::raw('CASE WHEN user_achievements.id IS NOT NULL THEN true ELSE false END as achieved')
            )
            ->get();

        $reviews = DB::table('player_reviews')
            ->join('users as reviewers', 'player_reviews.reviewer_id', '=', 'reviewers.id')
            ->where('player_reviews.reviewed_user_id', $user->id)
            ->select(
                'player_reviews.id as review_id',
                'player_reviews.rating',
                'player_reviews.comment',
                'player_reviews.created_at as review_date',
                'reviewers.first_name as reviewer_first_name',
                'reviewers.last_name as reviewer_last_name',
                'reviewers.username as reviewer_username',
                'reviewers.photo as reviewer_photo'
            )
            ->orderBy('player_reviews.created_at', 'desc')
            ->get()
            ->map(function ($review) {
                return [
                    'review_id' => $review->review_id,
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                    'review_date' => $review->review_date,
                    'reviewer' => [
                        'first_name' => $review->reviewer_first_name,
                        'last_name' => $review->reviewer_last_name,
                        'username' => $review->reviewer_username,
                        'photo' => $review->reviewer_photo
                    ]
                ];
            });

        // Calculate user statistics
        $totalMatches = $matches->count();
        $totalWins = $matches->where('user_won', true)->count();
        $totalGoals = $matches->sum('goals');
        $totalAssists = $matches->sum('assists');

        // Calculate total minutes played
        $totalMinutes = DB::table('matches')
            ->join('match_players', 'matches.id', '=', 'match_players.match_id')
            ->where('match_players.player_id', $user->id)
            ->where('matches.match_status', 'completed')
            ->sum('matches.duration_hours') * 60; // Convert hours to minutes

        // Calculate total MVPs (assuming you have MVP tracking - if not, set to 0 or implement logic)
        // For now, I'll set it to 0 as there's no MVP field in the provided schema
        $totalMvps = 0;

        $statistics = [
            'goals_scored' => $totalGoals,
            'total_mvps' => $totalMvps,
            'assists' => $totalAssists,
            'minutes_played' => $totalMinutes,
            'total_matches' => $totalMatches,
            'total_wins' => $totalWins,
            'win_rate' => $totalMatches > 0 ? round(($totalWins / $totalMatches) * 100, 2) : 0
        ];

        // Prepare user info
        $userInfo = [
            'id' => $user->id,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'username' => $user->username,
            'email' => $user->email,
            'phone' => $user->phone,
            'photo' => $user->photo,
            'user_type' => $user->user_type,
            'is_active' => $user->is_active,
            'position' => $user->position,
            'specific_position' => $user->specific_position,
            'nationality_code' => $user->nationality_code,
            'height' => $user->height,
            'weight' => $user->weight,
            'preferred_foot' => $user->preferred_foot,
            'birth_date' => $user->birth_date,
            'created_at' => date_format($user->created_at, "Y/m/d"),
            'updated_at' => $user->updated_at
        ];

        // Return comprehensive JSON response
        return response()->json([
            'user_info' => $userInfo,
            'statistics' => $statistics,
            'matches' => $matches->values(),
            'achievements' => $achievements,
            'reviews' => $reviews->values()

        ]);
    }

    public function postReview(Request $request)
    {
        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
            'reviewer_id' => 'required|exists:users,id',
            'reviewed_player_username' => 'required|exists:users,username',
        ]);

        // Find the reviewed user by username
        $reviewedUser = User::where('username', $validated['reviewed_player_username'])->first();

        if (!$reviewedUser) {
            return response()->json(['error' => 'User not found.'], 404);
        }

        // Create the review
        $review = PlayerReview::create([
            'reviewer_id' => $validated['reviewer_id'],
            'reviewed_user_id' => $reviewedUser->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        return response()->json(['message' => 'Review posted successfully.', 'review' => $review]);
    }

    public function deleteReview(Request $request, $reviewId): JsonResponse
    {
        try {
            // Validate review ID and get user_id from request
            if (!is_numeric($reviewId)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid review ID'
                ], 400);
            }

            $validatedData = $request->validate([
                'user_id' => 'required|integer', // Get user_id from request
            ]);

            // Find the review
            $review = PlayerReview::find($reviewId);

            if (!$review) {
                return response()->json([
                    'success' => false,
                    'message' => 'Review not found'
                ], 404);
            }

            // Check if the user owns this review
            if ($review->reviewer_id !== $validatedData['user_id']) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. You can only delete your own reviews.'
                ], 403);
            }

            // Store review info for response (optional)
            $deletedReviewInfo = [
                'review_id' => $review->review_id,
                'reviewed_player' => $review->reviewed_player_username,
                'deleted_at' => now()->toISOString()
            ];

            // Delete the review
            $review->delete();

            return response()->json([
                'success' => true,
                'message' => 'Review deleted successfully',
                'data' => $deletedReviewInfo
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Error deleting review: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while deleting the review'
            ], 500);
        }
    }

    public function updateReview(Request $request, $reviewId): JsonResponse
    {
        try {
            $validatedData = $request->validate([
                'user_id' => 'required|integer',
                'rating' => 'required|integer|min:1|max:5',
                'comment' => 'required|string|max:1000',
            ]);

            // Find the review
            $review = PlayerReview::find($reviewId);

            if (!$review) {
                return response()->json([
                    'success' => false,
                    'message' => 'Review not found'
                ], 404);
            }

            // Check if user is the owner
            if ($review->reviewer_id !== $validatedData['user_id']) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. You can only update your own reviews.'
                ], 403);
            }

            // Update fields
            $review->rating = $validatedData['rating'];
            $review->comment = $validatedData['comment'];
            $review->save();

            return response()->json([
                'success' => true,
                'message' => 'Review updated successfully',
                'data' => $review
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Error updating review: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while updating the review'
            ], 500);
        }
    }
}
