<?php

namespace App\Http\Controllers;

use App\Models\Pitch;
use App\Models\Tournament;
use App\Models\TournamentGroup;
use App\Models\TournamentGroupMatchSchedule;
use App\Models\TournamentGroupStanding;
use App\Models\TournamentGroupTeam;
use App\Models\TournamentMatch;
use App\Models\TournamentRound;
use App\Models\TournamentTeam;
use App\Models\TournamentTeamPlayer;
use App\Models\User;
use Carbon\Carbon;
use Dotenv\Exception\ValidationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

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
    public function createTournament(Request $request)
    {
        // Validate the incoming request
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'pitch_id' => 'required|exists:pitches,id',
            'format' => 'required|in:1v1,2v2,5v5,7v7',
            'team_size' => 'required|integer|min:4',
            'max_teams' => 'required|integer|in:4,8,16',
            'registration_start' => 'required|date|after:now',
            'registration_end' => 'required|date|after:registration_start',
            'tournament_start' => 'required|date|after:registration_end',
            'has_group_stage' => 'required|in:1,0', // Changed to accept "1" or "0"
            'tournament_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            \Log::info($validator->errors());
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Get the authenticated user (owner)
        $owner = Auth::user();

        // Verify the pitch belongs to the owner
        $pitch = Pitch::where('id', $request->pitch_id)
            ->where('owner_id', $owner->id)
            ->first();

        if (!$pitch) {
            return response()->json([
                'message' => 'Pitch not found or not owned by user',
            ], 403);
        }



        if ($pitch->format !== $request->format) {
            return response()->json([
                'message' => 'Format does not match pitch format',
            ], 422);
        }

        // Verify team_size matches format (e.g., 5v5 -> 8 players)
        $teamSizeMap = [
            '1v1' => 1 + 3,
            '2v2' => 2 + 3,
            '5v5' => 5 + 3,
            '7v7' => 7 + 3,
        ];

        if ($teamSizeMap[$request->format] !== (int) $request->team_size) {
            return response()->json([
                'message' => "Team size must be {$teamSizeMap[$request->format]} for {$request->format} format",
            ], 422);
        }

        // Handle tournament image upload
        $imagePath = null;
        if ($request->hasFile('tournament_image')) {
            $imagePath = $request->file('tournament_image')->store('tournament_images', 'public');
        }

        // Create the tournament
        $tournament = Tournament::create([
            'tournament_image' => $imagePath,
            'owner_id' => $owner->id,
            'pitch_id' => $request->pitch_id,
            'name' => $request->name,
            'format' => $request->format,
            'team_size' => $request->team_size,
            'max_teams' => $request->max_teams,
            'registration_start' => $request->registration_start,
            'registration_end' => $request->registration_end,
            'tournament_start' => $request->tournament_start,
            'tournament_end' => null,
            'status' => 'pending',
            'has_group_stage' => $request->has_group_stage === '1', // Convert to boolean
        ]);

        return response()->json([
            'message' => 'Tournament created successfully',
            'tournament' => $tournament,
        ], 201);
    }

    public function getGroupStageData(Request $request, $tournamentId)
    {
        $user = Auth::user();
        $tournament = Tournament::where('id', $tournamentId)
            ->where('owner_id', $user->id)
            ->firstOrFail();

        if (!$tournament->has_group_stage) {
            return response()->json(['message' => 'Tournament does not have a group stage'], 400);
        }

        $groups = TournamentGroup::where('tournament_id', $tournamentId)
            ->orderBy('group_order')
            ->get()
            ->mapWithKeys(function ($group) use ($tournamentId) {
                $teams = TournamentGroupTeam::where('group_id', $group->id)
                    ->with('team')
                    ->get()
                    ->map(function ($groupTeam) {
                        return [
                            'id' => $groupTeam->team ? $groupTeam->team->id : null,
                            'name' => $groupTeam->team ? $groupTeam->team->team_name : 'TBD',
                        ];
                    })
                    ->filter(function ($team) {
                        return $team['id'] !== null;
                    })
                    ->values()
                    ->toArray();

                $matches = TournamentGroupMatchSchedule::where('group_id', $group->id)
                    ->with(['teamA', 'teamB'])
                    ->get()
                    ->map(function ($match) use ($tournamentId) {
                        $tournamentMatch = TournamentMatch::where('tournament_id', $tournamentId)
                            ->where('group_id', $match->group_id)
                            ->where('team_a_id', $match->team_a_id)
                            ->where('team_b_id', $match->team_b_id)
                            ->first();

                        return [
                            'id' => "{$match->team_a_id}-{$match->team_b_id}-{$match->matchday}",
                            'team1' => $match->teamA ? $match->teamA->team_name : 'TBD',
                            'team2' => $match->teamB ? $match->teamB->team_name : 'TBD',
                            'team1Id' => $match->team_a_id,
                            'team2Id' => $match->team_b_id,
                            'score1' => $tournamentMatch ? ($tournamentMatch->team_a_score ?? '') : '',
                            'score2' => $tournamentMatch ? ($tournamentMatch->team_b_score ?? '') : '',
                            'played' => $tournamentMatch && $tournamentMatch->status === 'completed',
                            'matchday' => $match->matchday,
                        ];
                    })
                    ->toArray();

                $standings = TournamentGroupStanding::where('group_id', $group->id)
                    ->with('team')
                    ->orderBy('points', 'desc')
                    ->orderBy('goal_difference', 'desc')
                    ->orderBy('goals_for', 'desc')
                    ->get()
                    ->map(function ($standing, $index) {
                        return [
                            'team' => $standing->team ? $standing->team->team_name : 'TBD',
                            'teamId' => $standing->team_id,
                            'played' => $standing->matches_played,
                            'wins' => $standing->wins,
                            'draws' => $standing->draws,
                            'losses' => $standing->losses,
                            'goalsFor' => $standing->goals_for,
                            'goalsAgainst' => $standing->goals_against,
                            'goalDifference' => $standing->goal_difference,
                            'points' => $standing->points,
                            'position' => $index + 1,
                            'qualified' => $standing->qualified,
                        ];
                    })
                    ->toArray();

                return [$group->group_name => [
                    'group_id' => $group->id,
                    'teams' => $teams,
                    'matches' => $matches,
                    'standings' => $standings,
                ]];
            })
            ->toArray();

        return response()->json(['groups' => $groups]);
    }

    public function storeGroupStageData(Request $request)
    {
        $user = Auth::user();
        $request->validate([
            'tournament_id' => 'required|exists:tournaments,id',
            'group_id' => 'required|exists:tournament_groups,id',
            'match_id' => 'required|string',
            'team_a_id' => 'required|exists:tournament_teams,id',
            'team_b_id' => 'required|exists:tournament_teams,id',
            'team_a_score' => 'required|integer|min:0',
            'team_b_score' => 'required|integer|min:0',
            'matchday' => 'required|integer|min:1',
        ]);

        $tournament = Tournament::where('id', $request->tournament_id)
            ->where('owner_id', $user->id)
            ->firstOrFail();

        if ($tournament->status !== 'ongoing') {
            return response()->json(['message' => 'Tournament is not in ongoing status'], 400);
        }

        $groupRound = TournamentRound::where('tournament_id', $tournament->id)
            ->where('round_type', 'group_stage')
            ->first();

        if (!$groupRound) {
            return response()->json(['message' => 'Group stage round not found'], 400);
        }

        $matchSchedule = TournamentGroupMatchSchedule::where('group_id', $request->group_id)
            ->where('team_a_id', $request->team_a_id)
            ->where('team_b_id', $request->team_b_id)
            ->where('matchday', $request->matchday)
            ->first();

        if (!$matchSchedule) {
            return response()->json(['message' => 'Match schedule not found'], 404);
        }

        $match = TournamentMatch::updateOrCreate(
            [
                'tournament_id' => $tournament->id,
                'group_id' => $request->group_id,
                'team_a_id' => $request->team_a_id,
                'team_b_id' => $request->team_b_id,
            ],
            [
                'round_id' => $groupRound->id,
                'pitch_id' => $tournament->pitch_id,
                'match_datetime' => $tournament->tournament_start,
                'team_a_score' => $request->team_a_score,
                'team_b_score' => $request->team_b_score,
                'status' => 'completed',
                'match_number_in_round' => $matchSchedule->matchday,
                'bracket_position' => $matchSchedule->matchday,
                'winner_id' => $request->team_a_score > $request->team_b_score ? $request->team_a_id : ($request->team_a_score < $request->team_b_score ? $request->team_b_id : null),
                'loser_id' => $request->team_a_score < $request->team_b_score ? $request->team_a_id : ($request->team_a_score > $request->team_b_score ? $request->team_b_id : null),
            ]
        );

        $this->updateGroupStandings($request->group_id, $request->team_a_id, $request->team_b_id, $request->team_a_score, $request->team_b_score);

        Log::info("Group stage data stored for match in tournament {$tournament->id}", [
            'match_id' => $request->match_id,
            'group_id' => $request->group_id,
            'matchday' => $request->matchday,
        ]);

        return response()->json(['message' => 'Group stage data stored successfully']);
    }

    public function getTournament($tournamentId)
    {
        try {
            $tournament = Tournament::findOrFail($tournamentId);
            return response()->json([
                'data' => [
                    'id' => $tournament->id,
                    'has_group_stage' => $tournament->has_group_stage,
                    'team_size' => $tournament->team_size,
                    'max_teams' => $tournament->max_teams,

                ],
                'message' => 'Tournament details fetched successfully',
            ], 200);
        } catch (\Exception $e) {
            \Log::info("Failed to fetch tournament details: {$e->getMessage()}", [
                'tournament_id' => $tournamentId,
            ]);
            return response()->json([
                'message' => 'Failed to fetch tournament details: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getAllTournaments(Request $request)
    {
        try {
            $tournaments = Tournament::select([
                'id',
                'name',
                'status',
                'max_teams',
                'team_size',
                'has_group_stage',
                'tournament_image'
            ])->get();

            // Fetch team counts for all tournaments in one query
            $teamCounts = TournamentTeam::select('tournament_id', \DB::raw('COUNT(*) as team_count'))
                ->groupBy('tournament_id')
                ->pluck('team_count', 'tournament_id')
                ->toArray();

            // Fetch player counts for all teams in one query
            $playerCounts = TournamentTeamPlayer::select('team_id', \DB::raw('COUNT(*) as player_count'))
                ->groupBy('team_id')
                ->pluck('player_count', 'team_id')
                ->toArray();

            \Log::info('Fetched all tournaments', ['count' => $tournaments->count()]);

            return response()->json([
                'data' => $tournaments->map(function ($tournament) use ($teamCounts, $playerCounts) {
                    // Get team count for this tournament
                    $teamCount = $teamCounts[$tournament->id] ?? 0;

                    // Check if tournament has max_teams
                    $hasMaxTeams = $teamCount === $tournament->max_teams;

                    // Check if all teams have full players
                    $allTeamsFull = true;
                    if ($hasMaxTeams) {
                        $teams = TournamentTeam::where('tournament_id', $tournament->id)->pluck('id');
                        foreach ($teams as $teamId) {
                            $playerCount = $playerCounts[$teamId] ?? 0;
                            if ($playerCount < $tournament->team_size) {
                                $allTeamsFull = false;
                                break;
                            }
                        }
                    } else {
                        $allTeamsFull = false;
                    }

                    // Tournament is filled if it has max_teams and all teams have full players
                    $isFilled = $hasMaxTeams && $allTeamsFull;

                    return [
                        'id' => $tournament->id,
                        'name' => $tournament->name,
                        'status' => $tournament->status,
                        'max_teams' => $tournament->max_teams,
                        'has_group_stage' => (bool) $tournament->has_group_stage,
                        'image' => $tournament->tournament_image,
                        'is_filled' => $isFilled,
                    ];
                })->toArray(),
                'message' => 'Tournaments fetched successfully',
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Failed to fetch tournaments: {$e->getMessage()}");
            return response()->json([
                'message' => 'Failed to fetch tournaments: ' . $e->getMessage(),
            ], 500);
        }
    }


    public function generateBrackets(Request $request)
    {
        $user = Auth::user();
        $request->validate([
            'tournament_id' => 'required|exists:tournaments,id',
        ]);

        $tournament = Tournament::where('id', $request->tournament_id)
            ->where('owner_id', $user->id)
            ->firstOrFail();

        if (!$tournament->has_group_stage) {
            return response()->json(['message' => 'Tournament does not have a group stage'], 400);
        }

        if ($tournament->status !== 'ongoing') {
            return response()->json(['message' => 'Tournament is not in ongoing status'], 400);
        }

        // Check if all group stage matches are completed
        $groups = TournamentGroup::where('tournament_id', $tournament->id)->get();
        foreach ($groups as $group) {
            $scheduledMatches = TournamentGroupMatchSchedule::where('group_id', $group->id)->count();
            $completedMatches = TournamentMatch::where('tournament_id', $tournament->id)
                ->where('group_id', $group->id)
                ->where('status', 'completed')
                ->count();
            if ($scheduledMatches !== $completedMatches) {
                return response()->json(['message' => 'Not all group stage matches are completed'], 400);
            }
        }

        // Fetch qualified teams
        $qualifiedTeams = TournamentGroupStanding::whereIn('group_id', $groups->pluck('id'))
            ->where('qualified', true)
            ->with('team')
            ->get()
            ->map(function ($standing) {
                return [
                    'team_id' => $standing->team_id,
                    'team_name' => $standing->team ? $standing->team->team_name : 'TBD',
                    'group_id' => $standing->group_id,
                    'position' => $standing->position,
                ];
            })
            ->sortBy([['group_id', 'asc'], ['position', 'asc']])
            ->values()
            ->toArray();

        \Log::info('Qualified teams for tournament ' . $tournament->id, ['qualified_teams' => $qualifiedTeams]);
        \Log::info('Type of qualifiedTeams', ['type' => gettype($qualifiedTeams), 'is_array' => is_array($qualifiedTeams)]);

        if (count($qualifiedTeams) < 2) {
            return response()->json(['message' => 'Not enough qualified teams to generate brackets'], 400);
        }

        // Create elimination rounds with qualified teams
        $this->createEliminationRounds($tournament, $qualifiedTeams);

        \Log::info("Elimination brackets generated for tournament {$tournament->id}", [
            'qualified_teams' => $qualifiedTeams,
        ]);

        return response()->json(['message' => 'Elimination brackets generated successfully']);
    }

    public function getEliminationStageData(Request $request, $tournamentId)
    {
        $user = Auth::user();

        // Validate tournamentId
        if (!$tournamentId || !is_numeric($tournamentId)) {
            \Log::error("Invalid tournament ID provided", ['tournamentId' => $tournamentId]);
            return response()->json(['message' => 'The tournament id field is required.'], 422);
        }

        $tournament = Tournament::where('id', $tournamentId)
            ->where('owner_id', $user->id)
            ->first();

        if (!$tournament) {
            \Log::error("Tournament not found or not owned by user", ['tournamentId' => $tournamentId, 'userId' => $user->id]);
            return response()->json(['message' => 'Tournament not found or unauthorized'], 404);
        }

        // Fetch elimination rounds (exclude group_stage)
        $rounds = TournamentRound::where('tournament_id', $tournament->id)
            ->where('round_type', '!=', 'group_stage')
            ->orderBy('round_number', 'asc')
            ->get();

        if ($rounds->isEmpty()) {
            \Log::warning("No elimination rounds found for tournament {$tournament->id}");
            return response()->json(['message' => 'No elimination rounds found for this tournament'], 404);
        }

        $eliminationData = $rounds->map(function ($round) {
            $matches = TournamentMatch::where('round_id', $round->id)
                ->leftJoin('tournament_teams as team_a', 'tournament_matches.team_a_id', '=', 'team_a.id')
                ->leftJoin('tournament_teams as team_b', 'tournament_matches.team_b_id', '=', 'team_b.id')
                ->select(
                    'tournament_matches.id',
                    'tournament_matches.team_a_id',
                    'team_a.team_name as team_a_name',
                    'tournament_matches.team_b_id',
                    'team_b.team_name as team_b_name',
                    'tournament_matches.match_datetime',
                    'tournament_matches.status',
                    'tournament_matches.match_number_in_round',
                    'tournament_matches.bracket_position',
                    'tournament_matches.team_a_score',
                    'tournament_matches.team_b_score'
                )
                ->orderBy('tournament_matches.match_number_in_round', 'asc')
                ->get();

            return [
                'round_id' => $round->id,
                'round_name' => $round->name,
                'round_type' => $round->round_type,
                'round_number' => $round->round_number,
                'matches' => $matches,
            ];
        });

        \Log::info("Elimination stage data fetched for tournament {$tournament->id}", [
            'elimination_data' => $eliminationData->toArray(),
        ]);

        return response()->json([
            'message' => 'Elimination stage data retrieved successfully',
            'data' => $eliminationData,
        ]);
    }

    private function createEliminationRounds(Tournament $tournament, array $qualifiedTeams)
    {
        $numTeams = count($qualifiedTeams);
        if ($numTeams < 2) {
            \Log::warning("Not enough qualified teams for tournament {$tournament->id} to create elimination rounds: {$numTeams} teams found");
            return;
        }

        // Validate team data
        foreach ($qualifiedTeams as $index => $team) {
            if (!isset($team['team_id']) || !isset($team['group_id']) || !isset($team['position'])) {
                \Log::error("Invalid team data at index {$index}", ['team' => $team]);
                throw new \Exception("Invalid team data for tournament {$tournament->id}");
            }
        }

        // Define round types based on number of teams
        $rounds = [
            32 => 'round_of_32',
            16 => 'round_of_16',
            8 => 'quarter_final',
            4 => 'semi_final',
            2 => 'final',
        ];

        // Find the appropriate round type for the number of qualified teams
        $roundType = null;
        foreach ($rounds as $bracketSize => $name) {
            if ($numTeams === $bracketSize) {
                $roundType = $name;
                break;
            }
        }

        if ($roundType === null) {
            \Log::error("No suitable round type for {$numTeams} teams in tournament {$tournament->id}");
            throw new \Exception("Cannot create bracket for {$numTeams} teams in tournament {$tournament->id}");
        }

        \Log::info("Selected round type for {$numTeams} teams: {$roundType}", [
            'tournament_id' => $tournament->id,
        ]);

        // Check if round already exists
        $existingRound = TournamentRound::where('tournament_id', $tournament->id)
            ->where('round_type', $roundType)
            ->exists();
        if ($existingRound) {
            \Log::warning("Elimination round {$roundType} already exists for tournament {$tournament->id}");
            return;
        }

        // Create the first elimination round
        $round = TournamentRound::create([
            'tournament_id' => $tournament->id,
            'name' => ucfirst(str_replace('_', ' ', $roundType)),
            'round_number' => 2,
            'teams_required' => $numTeams,
            'round_type' => $roundType,
            'is_active' => true,
        ]);

        // Pair teams: 1st of one group vs last of another
        $matches = [];
        $numGroups = count(array_unique(array_column($qualifiedTeams, 'group_id')));
        \Log::info('Pairing teams for tournament ' . $tournament->id, ['num_teams' => $numTeams, 'num_groups' => $numGroups]);

        // Reindex array to ensure sequential keys
        $qualifiedTeams = array_values($qualifiedTeams);

        for ($i = 0; $i < $numTeams / 2; $i++) {
            if (!isset($qualifiedTeams[$i]) || !isset($qualifiedTeams[$numTeams - 1 - $i])) {
                \Log::error("Invalid team index for pairing", ['i' => $i, 'num_teams' => $numTeams]);
                throw new \Exception("Invalid team index for tournament {$tournament->id}");
            }
            $teamA = $qualifiedTeams[$i];
            $teamB = $qualifiedTeams[$numTeams - 1 - $i];
            \Log::info("Pairing match {$i}", [
                'team_a' => $teamA,
                'team_b' => $teamB,
            ]);
            $matches[] = [
                'team_a_id' => $teamA['team_id'],
                'team_b_id' => $teamB['team_id'],
            ];
        }

        // Create matches for the round
        $matchNumber = 1;
        foreach ($matches as $match) {
            \Log::info("Creating match {$matchNumber}", ['match' => $match]);
            TournamentMatch::create([
                'tournament_id' => $tournament->id,
                'round_id' => $round->id,
                'team_a_id' => $match['team_a_id'],
                'team_b_id' => $match['team_b_id'],
                'pitch_id' => $tournament->pitch_id,
                'match_datetime' => $tournament->tournament_start,
                'status' => 'scheduled',
                'match_number_in_round' => $matchNumber,
                'bracket_position' => $matchNumber,
            ]);
            $matchNumber++;
        }

        \Log::info("Elimination round {$roundType} created for tournament {$tournament->id} with {$numTeams} teams", [
            'matches' => $matches,
        ]);
    }

    private function updateGroupStandings($groupId, $teamAId, $teamBId, $scoreA, $scoreB)
    {
        $teamAStanding = TournamentGroupStanding::where('group_id', $groupId)
            ->where('team_id', $teamAId)
            ->firstOrFail();
        $teamBStanding = TournamentGroupStanding::where('group_id', $groupId)
            ->where('team_id', $teamBId)
            ->firstOrFail();

        $teamAStanding->matches_played += 1;
        $teamBStanding->matches_played += 1;
        $teamAStanding->goals_for += $scoreA;
        $teamAStanding->goals_against += $scoreB;
        $teamBStanding->goals_for += $scoreB;
        $teamBStanding->goals_against += $scoreA;

        if ($scoreA > $scoreB) {
            $teamAStanding->wins += 1;
            $teamAStanding->points += 3;
            $teamBStanding->losses += 1;
        } elseif ($scoreA < $scoreB) {
            $teamBStanding->wins += 1;
            $teamBStanding->points += 3;
            $teamAStanding->losses += 1;
        } else {
            $teamAStanding->draws += 1;
            $teamAStanding->points += 1;
            $teamBStanding->draws += 1;
            $teamBStanding->points += 1;
        }

        $teamAStanding->goal_difference = $teamAStanding->goals_for - $teamAStanding->goals_against;
        $teamBStanding->goal_difference = $teamBStanding->goals_for - $teamBStanding->goals_against;

        $teamAStanding->save();
        $teamBStanding->save();

        $standings = TournamentGroupStanding::where('group_id', $groupId)
            ->orderBy('points', 'desc')
            ->orderBy('goal_difference', 'desc')
            ->orderBy('goals_for', 'desc')
            ->get();

        foreach ($standings as $index => $standing) {
            $standing->position = $index + 1;
            $standing->qualified = $index < 2;
            $standing->save();
        }
    }

    public function storeEliminationMatchStats(Request $request)
    {
        try {
            $request->validate([
                'match_id' => 'required|exists:tournament_matches,id',
                'team_a_score' => 'required|integer|min:0',
                'team_b_score' => 'required|integer|min:0',
            ]);

            DB::beginTransaction();

            $match = TournamentMatch::findOrFail($request->match_id);

            // Check if the match is in the final round and prevent ties
            $round = TournamentRound::findOrFail($match->round_id);
            if ($round->round_type === 'final' && $request->team_a_score === $request->team_b_score) {
                \Log::error("Attempted to save a tie in the final round", [
                    'match_id' => $request->match_id,
                    'team_a_score' => $request->team_a_score,
                    'team_b_score' => $request->team_b_score,
                ]);
                return response()->json([
                    'message' => 'Final match cannot end in a tie',
                ], 400);
            }

            $match->update([
                'team_a_score' => $request->team_a_score,
                'team_b_score' => $request->team_b_score,
                'status' => 'completed',
            ]);

            // Fetch updated elimination stage data using joins
            $data = TournamentRound::where('tournament_id', $match->tournament_id)
                ->orderBy('round_number')
                ->get()
                ->map(function ($round) {
                    $matches = TournamentMatch::where('round_id', $round->id)
                        ->leftJoin('tournament_teams as team_a', 'tournament_matches.team_a_id', '=', 'team_a.id')
                        ->leftJoin('tournament_teams as team_b', 'tournament_matches.team_b_id', '=', 'team_b.id')
                        ->select(
                            'tournament_matches.id',
                            'tournament_matches.match_datetime',
                            'tournament_matches.match_number_in_round',
                            'tournament_matches.status',
                            'tournament_matches.team_a_id',
                            'team_a.team_name as team_a_name',
                            'tournament_matches.team_a_score',
                            'tournament_matches.team_b_id',
                            'team_b.team_name as team_b_name',
                            'tournament_matches.team_b_score'
                        )
                        ->get()
                        ->map(function ($match) {
                            return [
                                'id' => $match->id,
                                'match_datetime' => $match->match_datetime,
                                'match_number_in_round' => $match->match_number_in_round,
                                'status' => $match->status,
                                'team_a_id' => $match->team_a_id,
                                'team_a_name' => $match->team_a_name,
                                'team_a_score' => $match->team_a_score,
                                'team_b_id' => $match->team_b_id,
                                'team_b_name' => $match->team_b_name,
                                'team_b_score' => $match->team_b_score,
                            ];
                        })->toArray();

                    return [
                        'round_id' => $round->id,
                        'round_name' => $round->round_name,
                        'round_type' => $round->round_type,
                        'round_number' => $round->round_number,
                        'matches' => $matches,
                    ];
                })->toArray();

            DB::commit();

            return response()->json([
                'data' => $data,
                'message' => 'Match stats updated successfully',
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error("Failed to update match stats: {$e->getMessage()}", [
                'match_id' => $request->match_id,
            ]);
            return response()->json([
                'message' => 'Failed to update match stats: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function generateNextEliminationRoundEndpoint(Request $request, $tournamentId)
    {
        try {
            $user = Auth::user();

            if (!$tournamentId || !is_numeric($tournamentId)) {
                \Log::error("Invalid tournament ID provided", ['tournamentId' => $tournamentId]);
                return response()->json(['message' => 'The tournament id field is required.'], 422);
            }

            $tournament = Tournament::where('id', $tournamentId)
                ->where('owner_id', $user->id)
                ->first();

            if (!$tournament) {
                \Log::error("Tournament not found or not owned by user", [
                    'tournamentId' => $tournamentId,
                    'userId' => $user->id,
                ]);
                return response()->json(['message' => 'Tournament not found or unauthorized'], 404);
            }

            $currentRound = TournamentRound::where('tournament_id', $tournament->id)
                ->where('round_type', '!=', 'group_stage')
                ->where('is_active', true)
                ->orderBy('round_number', 'asc')
                ->first();

            if (!$currentRound) {
                \Log::warning("No active elimination round found for tournament {$tournament->id}");
                return response()->json(['message' => 'No active elimination round found'], 404);
            }

            $completedMatches = TournamentMatch::where('round_id', $currentRound->id)
                ->where('status', 'completed')
                ->count();
            $totalMatches = TournamentMatch::where('round_id', $currentRound->id)->count();
            if ($completedMatches !== $totalMatches) {
                \Log::warning("Not all matches in round {$currentRound->id} are completed", [
                    'completed' => $completedMatches,
                    'total' => $totalMatches,
                ]);
                return response()->json(['message' => 'Not all matches in the current round are completed'], 400);
            }

            // Validate number of winners
            $matches = TournamentMatch::where('round_id', $currentRound->id)->get();
            $winners = $matches->filter(function ($match) {
                return $match->team_a_score !== $match->team_b_score;
            })->map(function ($match) {
                return $match->team_a_score > $match->team_b_score ? $match->team_a_id : $match->team_b_id;
            })->count();

            $requiredWinners = $currentRound->round_type === 'quarter_final' ? 4 : 2;
            if ($winners < $requiredWinners) {
                \Log::warning("Not enough winners to create next round", [
                    'tournament_id' => $tournament->id,
                    'round_id' => $currentRound->id,
                    'winners' => $winners,
                    'required' => $requiredWinners,
                ]);
                return response()->json([
                    'message' => 'Not enough winners to create or update next round',
                ], 400);
            }

            if ($currentRound->round_type === 'final') {
                \Log::info("Current round is final, no further rounds to generate", [
                    'tournament_id' => $tournament->id,
                    'round_id' => $currentRound->id,
                ]);
                return response()->json(['message' => 'Tournament has reached the final round'], 400);
            }

            DB::beginTransaction();

            $this->generateNextEliminationRound($tournament, $currentRound);

            // Fetch updated elimination stage data using joins
            $data = TournamentRound::where('tournament_id', $tournamentId)
                ->orderBy('round_number')
                ->get()
                ->map(function ($round) {
                    $matches = TournamentMatch::where('round_id', $round->id)
                        ->leftJoin('tournament_teams as team_a', 'tournament_matches.team_a_id', '=', 'team_a.id')
                        ->leftJoin('tournament_teams as team_b', 'tournament_matches.team_b_id', '=', 'team_b.id')
                        ->select(
                            'tournament_matches.id',
                            'tournament_matches.match_datetime',
                            'tournament_matches.match_number_in_round',
                            'tournament_matches.status',
                            'tournament_matches.team_a_id',
                            'team_a.team_name as team_a_name',
                            'tournament_matches.team_a_score',
                            'tournament_matches.team_b_id',
                            'team_b.team_name as team_b_name',
                            'tournament_matches.team_b_score'
                        )
                        ->get()
                        ->map(function ($match) {
                            return [
                                'id' => $match->id,
                                'match_datetime' => $match->match_datetime,
                                'match_number_in_round' => $match->match_number_in_round,
                                'status' => $match->status,
                                'team_a_id' => $match->team_a_id,
                                'team_a_name' => $match->team_a_name,
                                'team_a_score' => $match->team_a_score,
                                'team_b_id' => $match->team_b_id,
                                'team_b_name' => $match->team_b_name,
                                'team_b_score' => $match->team_b_score,
                            ];
                        })->toArray();

                    return [
                        'round_id' => $round->id,
                        'round_name' => $round->round_name,
                        'round_type' => $round->round_type,
                        'round_number' => $round->round_number,
                        'matches' => $matches,
                    ];
                })->toArray();

            DB::commit();

            return response()->json([
                'data' => $data,
                'message' => 'Next elimination round generated successfully',
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error("Failed to generate next round: {$e->getMessage()}", [
                'tournament_id' => $tournamentId,
            ]);
            return response()->json([
                'message' => 'Failed to generate next round: ' . $e->getMessage(),
            ], 400);
        }
    }

    private function generateNextEliminationRound(Tournament $tournament, TournamentRound $currentRound)
    {
        $matches = TournamentMatch::where('round_id', $currentRound->id)
            ->leftJoin('tournament_teams as team_a', 'tournament_matches.team_a_id', '=', 'team_a.id')
            ->leftJoin('tournament_teams as team_b', 'tournament_matches.team_b_id', '=', 'team_b.id')
            ->select(
                'tournament_matches.id',
                'tournament_matches.team_a_id',
                'team_a.team_name as team_a_name',
                'tournament_matches.team_b_id',
                'team_b.team_name as team_b_name',
                'tournament_matches.team_a_score',
                'tournament_matches.team_b_score'
            )
            ->get();

        $winners = $matches->map(function ($match) {
            if ($match->team_a_score === null || $match->team_b_score === null) {
                Log::warning("Match {$match->id} has incomplete scores", [
                    'team_a_score' => $match->team_a_score,
                    'team_b_score' => $match->team_b_score,
                ]);
                return null;
            }
            if ($match->team_a_score > $match->team_b_score) {
                return [
                    'team_id' => $match->team_a_id,
                    'team_name' => $match->team_a_name ?: 'TBD',
                ];
            } elseif ($match->team_b_score > $match->team_a_score) {
                return [
                    'team_id' => $match->team_b_id,
                    'team_name' => $match->team_b_name ?: 'TBD',
                ];
            } else {
                Log::warning("Match {$match->id} ended in a tie", [
                    'team_a_score' => $match->team_a_score,
                    'team_b_score' => $match->team_b_score,
                ]);
                return null;
            }
        })->filter()->values()->toArray();

        // Define round types and minimum winners required
        $rounds = [
            'round_of_32' => ['next' => 'round_of_16', 'min_winners' => 16],
            'round_of_16' => ['next' => 'quarter_final', 'min_winners' => 8],
            'quarter_final' => ['next' => 'semi_final', 'min_winners' => 4],
            'semi_final' => ['next' => 'final', 'min_winners' => 2],
            'final' => ['next' => null, 'min_winners' => 0],
        ];

        $currentRoundType = $currentRound->round_type;
        if (!isset($rounds[$currentRoundType])) {
            Log::error("Invalid current round type: {$currentRoundType}", [
                'tournament_id' => $tournament->id,
                'round_id' => $currentRound->id,
            ]);
            throw new \Exception("Invalid current round type: {$currentRoundType}");
        }

        $nextRoundInfo = $rounds[$currentRoundType];
        if ($nextRoundInfo['next'] === null) {
            Log::info("No further rounds to generate", [
                'tournament_id' => $tournament->id,
                'current_round_type' => $currentRoundType,
            ]);
            return;
        }

        $minWinners = $nextRoundInfo['min_winners'];
        if (count($winners) < $minWinners) {
            Log::error("Not enough winners to create or update next round", [
                'tournament_id' => $tournament->id,
                'current_round_id' => $currentRound->id,
                'winners_count' => count($winners),
                'required_winners' => $minWinners,
            ]);
            throw new \Exception("Not enough winners to create or update next round for tournament {$tournament->id}");
        }

        $nextRoundType = $nextRoundInfo['next'];
        $nextRound = TournamentRound::where('tournament_id', $tournament->id)
            ->where('round_type', $nextRoundType)
            ->first();

        if ($nextRound) {
            Log::info("Next round {$nextRoundType} already exists for tournament {$tournament->id}, updating matches", [
                'round_id' => $nextRound->id,
                'winners_count' => count($winners),
            ]);

            TournamentMatch::where('round_id', $nextRound->id)->delete();

            $nextRound->update([
                'teams_required' => count($winners),
                'is_active' => true,
            ]);
        } else {
            Log::info("Creating new round {$nextRoundType} for tournament {$tournament->id}", [
                'winners_count' => count($winners),
            ]);

            $currentRound->update(['is_active' => false]);

            $nextRound = TournamentRound::create([
                'tournament_id' => $tournament->id,
                'name' => ucfirst(str_replace('_', ' ', $nextRoundType)),
                'round_number' => $currentRound->round_number + 1,
                'teams_required' => count($winners),
                'round_type' => $nextRoundType,
                'is_active' => true,
            ]);
        }

        $matches = [];
        for ($i = 0; $i < count($winners); $i += 2) {
            if (isset($winners[$i + 1])) {
                $matches[] = [
                    'team_a_id' => $winners[$i]['team_id'],
                    'team_b_id' => $winners[$i + 1]['team_id'],
                ];
            }
        }

        $matchNumber = 1;
        foreach ($matches as $match) {
            Log::info("Creating or updating match {$matchNumber} for round {$nextRoundType}", ['match' => $match]);
            TournamentMatch::create([
                'tournament_id' => $tournament->id,
                'round_id' => $nextRound->id,
                'team_a_id' => $match['team_a_id'],
                'team_b_id' => $match['team_b_id'],
                'pitch_id' => $tournament->pitch_id,
                'match_datetime' => $tournament->tournament_start,
                'status' => 'scheduled',
                'match_number_in_round' => $matchNumber,
                'bracket_position' => $matchNumber,
            ]);
            $matchNumber++;
        }

        Log::info("Round {$nextRoundType} processed for tournament {$tournament->id}", [
            'round_id' => $nextRound->id,
            'matches' => $matches,
        ]);
    }

    public function resetEliminationRound(Request $request, $tournamentId, $roundId)
    {
        try {
            DB::beginTransaction();

            // Validate tournament and round
            $round = TournamentRound::where('tournament_id', $tournamentId)
                ->where('id', $roundId)
                ->firstOrFail();

            // Delete matches for this round and subsequent rounds
            TournamentMatch::whereIn('round_id', function ($query) use ($tournamentId, $round) {
                $query->select('id')
                    ->from('tournament_rounds')
                    ->where('tournament_id', $tournamentId)
                    ->where('round_number', '>=', $round->round_number);
            })->delete();

            // Delete the rounds
            TournamentRound::where('tournament_id', $tournamentId)
                ->where('round_number', '>=', $round->round_number)
                ->delete();

            // Set the highest remaining round to active
            TournamentRound::where('tournament_id', $tournamentId)
                ->update(['is_active' => false]); // Deactivate all rounds first

            $highestRemainingRound = TournamentRound::where('tournament_id', $tournamentId)
                ->orderBy('round_number', 'desc')
                ->first();

            if ($highestRemainingRound) {
                $highestRemainingRound->update(['is_active' => true]);
                \Log::info("Activated round after reset", [
                    'tournament_id' => $tournamentId,
                    'round_id' => $highestRemainingRound->id,
                    'round_name' => $highestRemainingRound->round_name,
                ]);
            } else {
                \Log::info("No rounds left after reset for tournament {$tournamentId}");
            }

            DB::commit();

            // Fetch updated elimination stage data
            $data = TournamentRound::where('tournament_id', $tournamentId)
                ->orderBy('round_number')
                ->get()
                ->map(function ($round) {
                    $matches = TournamentMatch::where('round_id', $round->id)
                        ->leftJoin('tournament_teams as team_a', 'tournament_matches.team_a_id', '=', 'team_a.id')
                        ->leftJoin('tournament_teams as team_b', 'tournament_matches.team_b_id', '=', 'team_b.id')
                        ->select(
                            'tournament_matches.id',
                            'tournament_matches.match_datetime',
                            'tournament_matches.match_number_in_round',
                            'tournament_matches.status',
                            'tournament_matches.team_a_id',
                            'team_a.team_name as team_a_name',
                            'tournament_matches.team_a_score',
                            'tournament_matches.team_b_id',
                            'team_b.team_name as team_b_name',
                            'tournament_matches.team_b_score'
                        )
                        ->get()
                        ->map(function ($match) {
                            return [
                                'id' => $match->id,
                                'match_datetime' => $match->match_datetime,
                                'match_number_in_round' => $match->match_number_in_round,
                                'status' => $match->status,
                                'team_a_id' => $match->team_a_id,
                                'team_a_name' => $match->team_a_name,
                                'team_a_score' => $match->team_a_score,
                                'team_b_id' => $match->team_b_id,
                                'team_b_name' => $match->team_b_name,
                                'team_b_score' => $match->team_b_score,
                            ];
                        })->toArray();

                    return [
                        'round_id' => $round->id,
                        'round_name' => $round->round_name,
                        'round_type' => $round->round_type,
                        'round_number' => $round->round_number,
                        'matches' => $matches,
                    ];
                })->toArray();

            return response()->json([
                'data' => $data,
                'message' => 'Stage reset successfully',
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error("Failed to reset stage: {$e->getMessage()}", [
                'tournament_id' => $tournamentId,
                'round_id' => $roundId,
            ]);
            return response()->json([
                'message' => 'Failed to reset stage: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function getTournamentWinner(Request $request, $tournamentId)
    {
        try {
            $user = Auth::user();

            if (!$tournamentId || !is_numeric($tournamentId)) {
                \Log::error("Invalid tournament ID provided for winner", ['tournamentId' => $tournamentId]);
                return response()->json(['message' => 'The tournament id field is required.'], 422);
            }

            $tournament = Tournament::where('id', $tournamentId)
                ->where('owner_id', $user->id)
                ->first();

            if (!$tournament) {
                \Log::error("Tournament not found or not owned by user", [
                    'tournamentId' => $tournamentId,
                    'userId' => $user->id,
                ]);
                return response()->json(['message' => 'Tournament not found or unauthorized'], 404);
            }

            $finalRound = TournamentRound::where('tournament_id', $tournament->id)
                ->where('round_type', 'final')
                ->first();

            if (!$finalRound) {
                \Log::warning("No final round found for tournament {$tournament->id}");
                return response()->json(['message' => 'No final round found. Tournament is not complete.'], 404);
            }

            $finalMatch = TournamentMatch::where('round_id', $finalRound->id)
                ->where('status', 'completed')
                ->first();

            if (!$finalMatch) {
                \Log::warning("Final match not completed for tournament {$tournament->id}", [
                    'round_id' => $finalRound->id,
                ]);
                return response()->json(['message' => 'Final match is not completed.'], 400);
            }

            if ($finalMatch->team_a_score === null || $finalMatch->team_b_score === null) {
                \Log::warning("Final match scores are incomplete", [
                    'match_id' => $finalMatch->id,
                    'team_a_score' => $finalMatch->team_a_score,
                    'team_b_score' => $finalMatch->team_b_score,
                ]);
                return response()->json(['message' => 'Final match scores are incomplete.'], 400);
            }

            // Determine winner
            $winnerTeamId = $finalMatch->team_a_score > $finalMatch->team_b_score
                ? $finalMatch->team_a_id
                : $finalMatch->team_b_id;

            $winnerTeam = TournamentTeam::where('id', $winnerTeamId)
                ->select('id', 'team_name', 'tournament_id', 'captain_id', 'is_public', 'status')
                ->first();

            if (!$winnerTeam) {
                \Log::error("Winner team not found", [
                    'team_id' => $winnerTeamId,
                    'tournament_id' => $tournament->id,
                ]);
                return response()->json(['message' => 'Winner team not found.'], 404);
            }

            // Fetch players
            $players = $winnerTeam->players ?? [];

            $response = [
                'team' => [
                    'team_id' => $winnerTeam->id,
                    'team_name' => $winnerTeam->team_name,
                    'tournament_id' => $winnerTeam->tournament_id,
                    'captain_id' => $winnerTeam->captain_id,
                    'is_public' => $winnerTeam->is_public,
                    'status' => $winnerTeam->status,
                ],
                'players' => $players->map(function ($player) {
                    return [
                        'player_id' => $player->id,
                        'player_name' => $player->player_name,
                        'username' => $player->username,
                        'photo' => $player->photo,
                    ];
                })->toArray(),
                'message' => 'Tournament winner retrieved successfully',
            ];

            return response()->json($response, 200);
        } catch (\Exception $e) {
            \Log::error("Failed to retrieve tournament winner: {$e->getMessage()}", [
                'tournament_id' => $tournamentId,
            ]);
            return response()->json([
                'message' => 'Failed to retrieve tournament winner: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getTournamentPlayers(Request $request, $tournamentId)
    {
        try {
            $user = Auth::user();
            $roundType = $request->query('round_type', null);

            if (!$tournamentId || !is_numeric($tournamentId)) {
                Log::error("Invalid tournament ID provided for players", ['tournamentId' => $tournamentId]);
                return response()->json(['message' => 'The tournament id field is required.'], 422);
            }

            $tournament = Tournament::where('id', $tournamentId)
                ->where('owner_id', $user->id)
                ->first();

            if (!$tournament) {
                Log::error("Tournament not found or not owned by user", [
                    'tournamentId' => $tournamentId,
                    'userId' => $user->id,
                ]);
                return response()->json(['message' => 'Tournament not found or unauthorized'], 404);
            }

            // Base query for players
            $query = DB::table('tournament_team_players')
                ->join('tournament_teams', 'tournament_team_players.team_id', '=', 'tournament_teams.id')
                ->join('users', 'tournament_team_players.player_id', '=', 'users.id');

            if (!$roundType || $roundType === 'group_stage') {
                // For default or group_stage, show total stats per player
                $query->leftJoin('tournament_stats', 'tournament_team_players.player_id', '=', 'tournament_stats.player_id')
                    ->where('tournament_teams.tournament_id', $tournamentId)
                    ->groupBy(
                        'tournament_team_players.player_id',
                        'tournament_team_players.team_id',
                        'tournament_teams.team_name',
                        'users.first_name',
                        'users.last_name',
                        'users.username',
                        'users.photo'
                    )
                    ->select(
                        'tournament_teams.team_name as team',
                        'tournament_team_players.player_id',
                        DB::raw('CONCAT(users.first_name, " ", users.last_name) as player_name'),
                        'users.username',
                        'users.photo',
                        DB::raw('COALESCE(SUM(tournament_stats.goals), 0) as goals'),
                        DB::raw('COALESCE(SUM(tournament_stats.assists), 0) as assists'),
                        DB::raw('COALESCE(SUM(tournament_stats.yellow_cards), 0) as yellow_cards'),
                        DB::raw('COALESCE(SUM(tournament_stats.red_cards), 0) as red_cards')
                    )
                    ->orderBy('tournament_teams.team_name')
                    ->orderBy('player_name');
            } else {
                // For knockout rounds, show players per match
                $query->join('tournament_matches', function ($join) use ($tournamentId, $roundType) {
                    $join->where('tournament_matches.tournament_id', $tournamentId)
                        ->where(function ($query) {
                            $query->where('tournament_matches.team_a_id', '=', DB::raw('tournament_teams.id'))
                                ->orWhere('tournament_matches.team_b_id', '=', DB::raw('tournament_teams.id'));
                        })
                        ->whereIn('tournament_matches.round_id', function ($subQuery) use ($roundType) {
                            $subQuery->select('id')
                                ->from('tournament_rounds')
                                ->where('round_type', $roundType)
                                ->where('tournament_id', DB::raw('tournament_matches.tournament_id'));
                        });
                })
                    ->leftJoin('tournament_stats', 'tournament_team_players.player_id', '=', 'tournament_stats.player_id')
                    ->groupBy(
                        'tournament_team_players.player_id',
                        'tournament_team_players.team_id',
                        'tournament_teams.team_name',
                        'users.first_name',
                        'users.last_name',
                        'users.username',
                        'users.photo',
                        'tournament_matches.id'
                    )
                    ->select(
                        'tournament_teams.team_name as team',
                        'tournament_team_players.player_id',
                        DB::raw('CONCAT(users.first_name, " ", users.last_name) as player_name'),
                        'users.username',
                        'users.photo',
                        'tournament_matches.id as match_id',
                        DB::raw('COALESCE(SUM(tournament_stats.goals), 0) as goals'),
                        DB::raw('COALESCE(SUM(tournament_stats.assists), 0) as assists'),
                        DB::raw('COALESCE(SUM(tournament_stats.yellow_cards), 0) as yellow_cards'),
                        DB::raw('COALESCE(SUM(tournament_stats.red_cards), 0) as red_cards')
                    )
                    ->whereIn('tournament_team_players.team_id', function ($subQuery) use ($tournamentId, $roundType) {
                        $subQuery->select('team_a_id')
                            ->from('tournament_matches')
                            ->where('tournament_id', $tournamentId)
                            ->whereIn('round_id', function ($q) use ($roundType) {
                                $q->select('id')
                                    ->from('tournament_rounds')
                                    ->where('round_type', $roundType)
                                    ->where('tournament_id', DB::raw('tournament_matches.tournament_id'));
                            })
                            ->union(
                                DB::table('tournament_matches')
                                    ->select('team_b_id')
                                    ->where('tournament_id', $tournamentId)
                                    ->whereIn('round_id', function ($q) use ($roundType) {
                                        $q->select('id')
                                            ->from('tournament_rounds')
                                            ->where('round_type', $roundType)
                                            ->where('tournament_id', DB::raw('tournament_matches.tournament_id'));
                                    })
                            );
                    })
                    ->orderBy('tournament_teams.team_name')
                    ->orderBy('player_name')
                    ->orderBy('tournament_matches.id', 'asc');
            }

            // Log query for debugging
            $sql = $query->toSql();
            $bindings = $query->getBindings();
            Log::debug("Executing getTournamentPlayers query", [
                'sql' => $sql,
                'bindings' => $bindings,
                'tournament_id' => $tournamentId,
                'round_type' => $roundType,
            ]);

            $players = $query->get();

            // Log player count and sample data
            Log::debug("Players retrieved", [
                'count' => $players->count(),
                'tournament_id' => $tournamentId,
                'round_type' => $roundType,
                'sample' => $players->take(5)->toArray(),
            ]);

            // Get available round types for the dropdown
            $roundTypes = TournamentRound::where('tournament_id', $tournamentId)
                ->pluck('round_type')
                ->map(function ($type) {
                    return [
                        'value' => $type,
                        'label' => str_replace('_', ' ', ucwords($type))
                    ];
                })
                ->values()
                ->toArray();

            return response()->json([
                'players' => $players,
                'round_types' => $roundTypes,
                'matchdays' => [] // No matchdays since stats are tournament-wide
            ], 200);
        } catch (\Exception $e) {
            Log::error("Failed to retrieve tournament players: {$e->getMessage()}", [
                'tournament_id' => $tournamentId,
                'round_type' => $roundType,
            ]);
            return response()->json([
                'message' => 'Failed to retrieve tournament players: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function storePlayerStats(Request $request)
    {
        try {
            $request->validate([
                'tournament_id' => 'required|exists:tournaments,id',
                'player_id' => 'required|exists:users,id',
                'goals' => 'required|integer|min:0',
                'assists' => 'required|integer|min:0',
            ]);

            $user = Auth::user();
            $tournamentId = $request->tournament_id;

            $tournament = Tournament::where('id', $tournamentId)
                ->where('owner_id', $user->id)
                ->first();

            if (!$tournament) {
                Log::error("Tournament not found or not owned by user", [
                    'tournamentId' => $tournamentId,
                    'userId' => $user->id,
                ]);
                return response()->json(['message' => 'Tournament not found or unauthorized'], 404);
            }

            // Verify player is in a team for the tournament
            $playerInTournament = DB::table('tournament_team_players')
                ->join('tournament_teams', 'tournament_team_players.team_id', '=', 'tournament_teams.id')
                ->where('tournament_teams.tournament_id', $tournamentId)
                ->where('tournament_team_players.player_id', $request->player_id)
                ->exists();

            if (!$playerInTournament) {
                Log::error("Player not in tournament teams", [
                    'player_id' => $request->player_id,
                    'tournament_id' => $tournamentId,
                ]);
                return response()->json(['message' => 'Player not found in tournament teams'], 404);
            }

            DB::beginTransaction();

            \App\Models\TournamentStat::updateOrCreate(
                [
                    'player_id' => $request->player_id,
                ],
                [
                    'goals' => $request->goals,
                    'assists' => $request->assists,
                    'yellow_cards' => $request->yellow_cards,
                    'red_cards' => $request->red_cards,
                ]
            );

            DB::commit();

            return response()->json(['message' => 'Player stats updated successfully'], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Failed to store player stats: {$e->getMessage()}", [
                'tournament_id' => $request->tournament_id,
                'player_id' => $request->player_id,
            ]);
            return response()->json([
                'message' => 'Failed to store player stats: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function getTournamentTeamsAndPlayers($tournament_id)
    {
        try {
            $tournament = Tournament::with(['tournamentTeams.users', 'tournamentTeams.captain'])
                ->findOrFail($tournament_id);

            // Fetch users not already assigned to teams in this tournament
            $usedUserIds = $tournament->tournamentTeams
                ->flatMap->users
                ->pluck('id')
                ->toArray();
            $availableUsers = User::whereNotIn('id', $usedUserIds)->get();

            $data = [
                'id' => $tournament->id,
                'max_teams' => $tournament->max_teams,
                'team_size' => $tournament->team_size,
                'teams' => $tournament->tournamentTeams->map(function ($team) {
                    return [
                        'id' => $team->id,
                        'team_name' => $team->team_name ?? 'Unnamed Team',
                        'captain' => $team->captain ? [
                            'id' => $team->captain->id,
                            'name' => trim($team->captain->first_name . ' ' . $team->captain->last_name) ?: ($team->captain->username ?? 'Unknown Captain'),
                            'username' => $team->captain->username,
                        ] : null,
                        'players' => $team->users->map(function ($user) {
                            return [
                                'id' => $user->id,
                                'name' => trim($user->first_name . ' ' . $user->last_name) ?: ($user->username ?? 'Unknown User'),
                                'username' => $user->username,
                                'position' => $user->position ?? 'N/A',
                            ];
                        })->toArray(),
                    ];
                })->toArray(),
                'players' => $availableUsers->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => trim($user->first_name . ' ' . $user->last_name) ?: ($user->username ?? 'Unknown User'),
                        'username' => $user->username,
                        'position' => $user->position ?? 'N/A',
                    ];
                })->toArray(),
            ];

            return response()->json([
                'data' => $data,
                'message' => 'Teams and users fetched successfully'
            ], 200);
        } catch (\Exception $e) {
            Log::error("Error fetching tournament teams and users: {$e->getMessage()}");
            return response()->json([
                'message' => 'Failed to fetch tournament teams and users',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function storeTournamentTeamsAndPlayers(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'tournament_id' => 'required|exists:tournaments,id',
            'teams' => 'required|array',
            'teams.*.id' => 'nullable|exists:tournament_teams,id',
            'teams.*.name' => 'required|string|max:255',
            'teams.*.captain_id' => 'nullable|exists:users,id',
            'teams.*.player_ids' => 'required|array|size:8',
            'teams.*.player_ids.*' => 'nullable|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $tournamentId = $request->tournament_id;
        $teamsData = $request->teams;

        DB::transaction(function () use ($tournamentId, $teamsData) {
            foreach ($teamsData as $index => $teamData) {
                // Check for duplicate team name
                $existingTeam = TournamentTeam::where('tournament_id', $tournamentId)
                    ->where('team_name', $teamData['name'])
                    ->where('id', '!=', $teamData['id'] ?? 0)
                    ->first();
                if ($existingTeam) {
                    throw new \Illuminate\Validation\ValidationException(null, response()->json([
                        'message' => 'Validation failed',
                        'errors' => [
                            "teams.{$index}.name" => ["The team name {$teamData['name']} is already taken in this tournament."],
                        ],
                    ], 422));
                }

                // Validate captain_id if team has players
                $hasPlayers = array_filter($teamData['player_ids'], fn($id) => $id !== null);
                if ($hasPlayers && !$teamData['captain_id']) {
                    throw new \Illuminate\Validation\ValidationException(null, response()->json([
                        'message' => 'Validation failed',
                        'errors' => [
                            "teams.{$index}.captain_id" => ["A captain is required for team {$teamData['name']} since it has players."],
                        ],
                    ], 422));
                }

                // Validate captain_id is in player_ids if provided
                if ($teamData['captain_id'] && !in_array($teamData['captain_id'], array_filter($teamData['player_ids']))) {
                    throw new \Illuminate\Validation\ValidationException(null, response()->json([
                        'message' => 'Validation failed',
                        'errors' => [
                            "teams.{$index}.captain_id" => ["The captain must be one of the selected players for team {$teamData['name']}."],
                        ],
                    ], 422));
                }

                // Filter out already assigned players
                $validPlayerIds = [];
                foreach ($teamData['player_ids'] as $playerId) {
                    if ($playerId) {
                        $isAssigned = TournamentTeamPlayer::where('player_id', $playerId)
                            ->whereHas('team', fn($q) => $q->where('tournament_id', $tournamentId))
                            ->where('team_id', '!=', $teamData['id'] ?? 0)
                            ->exists();

                        if (!$isAssigned) {
                            $validPlayerIds[] = $playerId;
                        }
                    }
                }

                // Skip team creation/update if no valid players
                if ($hasPlayers && empty($validPlayerIds)) {
                    throw new \Illuminate\Validation\ValidationException(null, response()->json([
                        'message' => 'Validation failed',
                        'errors' => [
                            "teams.{$index}.player_ids" => ["No valid players available for team {$teamData['name']}. All provided players are already assigned."],
                        ],
                    ], 422));
                }

                // Ensure captain_id is among valid players if provided
                if ($teamData['captain_id'] && !in_array($teamData['captain_id'], $validPlayerIds)) {
                    throw new \Illuminate\Validation\ValidationException(null, response()->json([
                        'message' => 'Validation failed',
                        'errors' => [
                            "teams.{$index}.captain_id" => ["The captain for team {$teamData['name']} must be one of the valid, unassigned players."],
                        ],
                    ], 422));
                }

                // Profanity filter
                $badWords = ['fuck', 'hell', 'shit']; // Expand as needed
                if (preg_match('/\b(' . implode('|', $badWords) . ')\b/i', strtolower($teamData['name']))) {
                    throw new \Illuminate\Validation\ValidationException(null, response()->json([
                        'message' => 'Validation failed',
                        'errors' => [
                            "teams.{$index}.name" => ["The team name {$teamData['name']} contains inappropriate words."],
                        ],
                    ], 422));
                }

                if ($teamData['id']) {
                    // Update existing team
                    $team = TournamentTeam::find($teamData['id']);
                    if (!$team || $team->tournament_id != $tournamentId) {
                        throw new \Illuminate\Validation\ValidationException(null, response()->json([
                            'message' => 'Validation failed',
                            'errors' => [
                                "teams.{$index}.id" => ["Invalid team ID {$teamData['id']} for tournament ID {$tournamentId}."],
                            ],
                        ], 422));
                    }
                    $team->update([
                        'team_name' => $teamData['name'],
                        'captain_id' => $teamData['captain_id'],
                    ]);

                    // Remove existing players and re-add valid ones
                    TournamentTeamPlayer::where('team_id', $team->id)->delete();
                    foreach ($validPlayerIds as $playerId) {
                        TournamentTeamPlayer::create([
                            'team_id' => $team->id,
                            'player_id' => $playerId,
                        ]);
                    }
                } else {
                    // Create new team
                    $team = TournamentTeam::create([
                        'tournament_id' => $tournamentId,
                        'captain_id' => $teamData['captain_id'],
                        'team_name' => $teamData['name'],
                        'status' => 'pending',
                        'is_public' => true,
                        'join_password' => null,
                    ]);

                    foreach ($validPlayerIds as $playerId) {
                        TournamentTeamPlayer::create([
                            'team_id' => $team->id,
                            'player_id' => $playerId,
                        ]);
                    }
                }
            }
        });

        return response()->json(['message' => 'Teams and players saved successfully']);
    }

    public function removePlayerFromTeam(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'tournament_id' => 'required|exists:tournaments,id',
            'team_id' => 'required|exists:tournament_teams,id',
            'player_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $tournamentId = $request->tournament_id;
        $teamId = $request->team_id;
        $playerId = $request->player_id;

        $team = TournamentTeam::where('id', $teamId)
            ->where('tournament_id', $tournamentId)
            ->first();

        if (!$team) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => [
                    'team_id' => ["The team with ID $teamId does not belong to tournament ID $tournamentId."],
                ],
            ], 422);
        }

        $playerAssignment = TournamentTeamPlayer::where('team_id', $teamId)
            ->where('player_id', $playerId)
            ->first();

        if (!$playerAssignment) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => [
                    'player_id' => ["The player with ID $playerId is not assigned to team ID $teamId."],
                ],
            ], 422);
        }

        DB::transaction(function () use ($team, $teamId, $playerId, $playerAssignment) {
            $playerAssignment->delete();

            if ($team->captain_id === $playerId) {
                $remainingPlayers = TournamentTeamPlayer::where('team_id', $teamId)
                    ->pluck('player_id')
                    ->toArray();

                $team->update(['captain_id' => !empty($remainingPlayers) ? $remainingPlayers[0] : null]);
            }
        });

        return response()->json(['message' => "Player with ID $playerId removed from team ID $teamId successfully"]);
    }
}
