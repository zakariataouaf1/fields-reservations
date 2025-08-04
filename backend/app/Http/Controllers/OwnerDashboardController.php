<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OwnerDashboardController extends Controller
{
    public function getOwnerData()
    {
        $user = Auth::user();
        if (!$user || !$user->roles()->where('name', 'pitch_owner')->exists()) {
            return response()->json([
                'error' => 'Unauthorized. Only pitch owners can access this data.'
            ], 403);
        }

        // Get total revenue from paid matches for pitches owned by the user
        $totalRevenue = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->where('pitches.owner_id', $user->id)
            ->where('matches.payment_status', 'paid')
            ->sum(DB::raw('pitches.price_per_hour * matches.duration_hours'));
        // Get total matches for pitches owned by the user
        $totalMatches = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->where('pitches.owner_id', $user->id)
            ->count();

        // Get matches for the current month
        $currentMonthMatches = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->where('pitches.owner_id', $user->id)
            ->whereYear('matches.match_date', Carbon::now()->year)
            ->whereMonth('matches.match_date', Carbon::now()->month)
            ->count();

        // Get detailed matches data
        $upcomingMatches = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->join('users', 'matches.host_id', '=', 'users.id')
            ->where('pitches.owner_id', $user->id)
            ->where('matches.match_status', 'scheduled')
            ->select(
                'matches.id',
                'matches.match_code',
                'pitches.name as pitch_name',
                'users.username as host_username',
                'users.first_name as first_name',
                'users.last_name as last_name',
                'matches.match_date',
                'matches.start_time',
                'matches.end_time',
                'matches.duration_hours',
                'matches.max_players',
                'matches.visibility',
                'matches.total_price',
                'matches.payment_status',
                'matches.match_status',
                'matches.is_room_closed',
                'matches.notes',
                'pitches.photo as photo'
            )
            ->orderBy('matches.match_date', 'desc')
            ->get();

        // Get cancelled matches (status: canceled)
        $cancelledMatches = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->join('users', 'matches.host_id', '=', 'users.id')
            ->where('pitches.owner_id', $user->id)
            ->where('matches.match_status', 'canceled')
            ->select(
                'matches.id',
                'matches.match_code',
                'pitches.name as pitch_name',
                'users.username as host_username',
                'users.first_name as first_name',
                'users.last_name as last_name',
                'matches.match_date',
                'matches.start_time',
                'matches.end_time',
                'matches.duration_hours',
                'matches.max_players',
                'matches.visibility',
                'matches.total_price',
                'matches.payment_status',
                'matches.match_status',
                'matches.is_room_closed',
                'matches.notes',
                'pitches.photo as photo'
            )
            ->orderBy('matches.match_date', 'desc')
            ->get();

        // Get pending matches for stats
        $pendingMatches = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->join('users', 'matches.host_id', '=', 'users.id')
            ->leftJoin('match_results', 'matches.id', '=', 'match_results.match_id')
            ->where('pitches.owner_id', $user->id)
            ->where('matches.match_status', 'completed')
            ->whereNotNull('matches.custom_size')
            ->select(
                'matches.id',
                'matches.match_code',
                'pitches.name as pitch_name',
                'users.username as host_username',
                'users.first_name as first_name',
                'users.last_name as last_name',
                'matches.match_date',
                'matches.custom_size',
                'pitches.photo as photo',
                DB::raw('COALESCE(match_results.team_a_score, 0) as team_a_score'),
                DB::raw('COALESCE(match_results.team_b_score, 0) as team_b_score'),
                DB::raw('
                    (SELECT COUNT(*) FROM player_stats 
                     INNER JOIN match_players ON player_stats.match_id = match_players.match_id 
                     AND player_stats.player_id = match_players.player_id 
                     WHERE player_stats.match_id = matches.id 
                     AND (match_players.is_absent = 0 OR match_players.is_absent IS NULL)) as stats_count
                ')
            )
            ->get()
            ->map(function ($match) {
                $sizes = explode('v', $match->custom_size);
                $totalPlayers = count($sizes) === 2 ? (int)$sizes[0] + (int)$sizes[1] : 0;
                $statsCount = $match->stats_count;
                if ($totalPlayers > $statsCount) {
                    $players = DB::table('match_players')
                        ->join('users', 'match_players.player_id', '=', 'users.id')
                        ->leftJoin('player_stats', function ($join) use ($match) {
                            $join->on('player_stats.match_id', '=', DB::raw($match->id))
                                ->on('player_stats.player_id', '=', 'match_players.player_id');
                        })
                        ->where('match_players.match_id', $match->id)
                        ->select(
                            'match_players.player_id as player_id',
                            'users.username',
                            'users.first_name',
                            'users.last_name',
                            'users.photo as player_photo',
                            'match_players.team',
                            'match_players.is_confirmed',
                            'match_players.is_absent',
                            DB::raw('COALESCE(player_stats.goals, 0) as goals'),
                            DB::raw('COALESCE(player_stats.assists, 0) as assists')
                        )
                        ->get()
                        ->toArray();
                    return [
                        'id' => $match->id,
                        'match_code' => $match->match_code,
                        'pitch_name' => $match->pitch_name,
                        'host_username' => $match->host_username,
                        'first_name' => $match->first_name,
                        'last_name' => $match->last_name,
                        'match_date' => $match->match_date,
                        'missing_stats_count' => $totalPlayers - $statsCount,
                        'photo' => $match->photo,
                        'team_a_score' => (int)$match->team_a_score,
                        'team_b_score' => (int)$match->team_b_score,
                        'players_in_match' => $players
                    ];
                }
                return null;
            })
            ->filter()
            ->values();

        $completedMatches = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->join('users', 'matches.host_id', '=', 'users.id')
            ->where('pitches.owner_id', $user->id)
            ->where('matches.match_status', 'completed')
            ->whereNotNull('matches.custom_size') // Ensure custom_size is not null
            ->select(
                'matches.id',
                'matches.match_code',
                'pitches.name as pitch_name',
                'users.username as host_username',
                'users.first_name as first_name',
                'users.last_name as last_name',
                'matches.match_date',
                'matches.custom_size',
                'pitches.photo as photo',
                DB::raw('
                    (SELECT COUNT(*) FROM player_stats WHERE player_stats.match_id = matches.id) as stats_count
                ')
            )
            ->get()
            ->map(function ($match) {
                // Parse custom_size (e.g., "5v3" -> 8)
                $sizes = explode('v', $match->custom_size);
                $totalPlayers = count($sizes) === 2 ? (int)$sizes[0] + (int)$sizes[1] : 0;
                $statsCount = $match->stats_count;
                // Only include matches where stats_count >= totalPlayers
                if ($statsCount >= $totalPlayers) {
                    return [
                        'id' => $match->id,
                        'match_code' => $match->match_code,
                        'pitch_name' => $match->pitch_name,
                        'host_username' => $match->host_username,
                        'first_name' => $match->first_name,
                        'last_name' => $match->last_name,
                        'match_date' => $match->match_date,
                        'missing_stats_count' => 0, // No missing stats
                        'photo' => $match->photo,
                    ];
                }
                return null;
            })
            ->filter() // Remove null entries
            ->values(); // Reindex array


        $pitches = DB::table('pitches')
            ->where('owner_id', $user->id)
            ->select(
                'id',
                'name',
                'description',
                'address',
                'price_per_hour',
                'format',
                'surface_type',
                'sheltered',
                'seating_available',
                'cameras',
                'is_active',
                'photo',
                'facilities'
            )
            ->get()
            ->map(function ($pitch) {
                // Fetch availability
                $availability = DB::table('pitch_availability')
                    ->where('pitch_id', $pitch->id)
                    ->select(
                        'day_of_week',
                        'start_time',
                        'end_time',
                        'is_available'
                    )
                    ->get()
                    ->toArray();
                $pitch->availability = $availability;

                // Fetch secondary images
                $images = DB::table('pitch_images')
                    ->where('pitch_id', $pitch->id)
                    ->pluck('image_path')
                    ->toArray();
                $pitch->images = $images;

                $pitch->facilities = $pitch->facilities ? json_decode($pitch->facilities, true) : [];

                return $pitch;
            });

        return response()->json([
            'total_revenue' => number_format($totalRevenue, 2),
            'total_matches' => $totalMatches,
            'current_month_matches' => $currentMonthMatches,
            'upcomingMatches' => $upcomingMatches,
            'cancelledMatches' => $cancelledMatches,
            'pendingMatches' => $pendingMatches,
            'completedMatches' => $completedMatches,
            'owner_pitches' => $pitches,
        ], 200);
    }

    public function storeMatchStats(Request $request)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        try {
            $validated = $request->validate([
                'match_id' => 'required|exists:matches,id',
                'stats' => 'required|array|min:1',
                'stats.*.player_id' => 'required|integer|exists:match_players,player_id,match_id,' . $request->match_id,
                'stats.*.goals' => 'required|integer|min:0',
                'stats.*.assists' => 'required|integer|min:0',
                'stats.*.is_absent' => 'required|boolean',
                'match_results' => 'required|array',
                'match_results.team_a_score' => 'required|integer|min:0',
                'match_results.team_b_score' => 'required|integer|min:0',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::info($e->errors());
            return response()->json(['error' => $e->errors()], 422);
        }

        $matchExists = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->where('matches.id', $validated['match_id'])
            ->where('pitches.owner_id', $user->id)
            ->exists();
        if (!$matchExists) {
            return response()->json(['error' => 'Match not found or not authorized'], 404);
        }

        DB::transaction(function () use ($validated) {
            // Save match results
            DB::table('match_results')->updateOrInsert(
                ['match_id' => $validated['match_id']],
                [
                    'team_a_score' => (int)$validated['match_results']['team_a_score'],
                    'team_b_score' => (int)$validated['match_results']['team_b_score'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );

            // Save player stats
            foreach ($validated['stats'] as $stat) {
                DB::table('match_players')->updateOrInsert(
                    [
                        'match_id' => $validated['match_id'],
                        'player_id' => $stat['player_id'],
                    ],
                    [
                        'is_absent' => $stat['is_absent'],
                        'updated_at' => now(),
                    ]
                );

                DB::table('player_stats')->updateOrInsert(
                    [
                        'match_id' => $validated['match_id'],
                        'player_id' => $stat['player_id'],
                    ],
                    [
                        'goals' => $stat['is_absent'] ? 0 : $stat['goals'],
                        'assists' => $stat['is_absent'] ? 0 : $stat['assists'],
                        'yellow_cards' => 0,
                        'red_cards' => 0,
                        'notes' => null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                );
            }
        });

        return response()->json(['message' => 'Player stats and match result saved successfully']);
    }
}
