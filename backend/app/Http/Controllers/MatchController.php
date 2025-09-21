<?php

namespace App\Http\Controllers;

use App\Models\Matche;
use App\Models\MatchPlayer;
use App\Models\Payment;
use App\Models\PitchAvailability;
use Carbon\Carbon;
use DateTime;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class MatchController extends Controller
{
    public function getOpenMatches()
    {
        $openMatches = Matche::with([
            'pitch:id,name,city_id,price_per_hour',
            'pitch.city:id,name',
            'host:id,first_name,last_name',
        ])
            ->withCount('players')
            ->whereIn('match_status', ['scheduled', 'ongoing'])
            ->get();



        return response()->json([
            'openMatches' => $openMatches->map(function ($match) {

                $startDateTime = Carbon::parse($match->match_date)->setTimeFromTimeString($match->start_time);
                $now = Carbon::now();

                if ($startDateTime->isFuture()) {
                    $diffInMinutes = (int) $now->diffInMinutes($startDateTime);

                    if ($diffInMinutes < 60) {
                        $timeLeft = "in $diffInMinutes minutes";
                    } elseif ($diffInMinutes < 1440) {
                        $diffInHours = (int) $now->diffInHours($startDateTime);
                        $timeLeft = "in $diffInHours hours";
                    } else {
                        $diffInDays = (int) $now->diffInDays($startDateTime);
                        $timeLeft = "in $diffInDays days";
                    }
                } else {
                    $timeLeft = "started";
                }

                $pricePerHour = $match->pitch?->price_per_hour ?? 0;
                $totalPrice = $match->duration_hours * $pricePerHour;

                return [
                    'id' => $match->id,
                    'match_code' => $match->match_code,
                    'match_date' => $match->match_date,
                    'start_time' => $match->start_time,
                    'end_time' => $match->end_time,
                    'duration_hours' => $match->duration_hours,
                    'max_players' => $match->max_players,
                    'match_status' => $match->match_status,
                    'players_count' => $match->players_count,
                    'city' => $match->pitch?->city?->name,
                    'host' => $match->host->first_name . ' ' . $match->host->last_name,
                    'pitch' => $match->pitch->name,
                    'price_per_hour' => $pricePerHour,
                    'time_left' => $timeLeft,
                    'total_price' => $totalPrice,
                    'visibility' => $match->visibility,
                ];
            }),
        ]);
    }

    public function getFinishedMatches()
    {
        $finishedMatches = Matche::with([
            'pitch:id,name,city_id,price_per_hour',
            'pitch.city:id,name',
            'host:id,first_name,last_name'
        ])
            ->withCount('players')
            ->whereIn('match_status', ['completed', 'cancelled'])
            ->get();

        return response()->json([
            'finishedMatches' => $finishedMatches->map(function ($match) {
                $pricePerHour = $match->pitch?->price_per_hour ?? 0;
                $totalPrice = $match->duration_hours * $pricePerHour;

                return [
                    'id' => $match->id,
                    'match_code' => $match->match_code,
                    'match_date' => $match->match_date,
                    'start_time' => $match->start_time,
                    'end_time' => $match->end_time,
                    'duration_hours' => $match->duration_hours,
                    'max_players' => $match->max_players,
                    'match_status' => $match->match_status,
                    'players_count' => $match->players_count,
                    'city' => $match->pitch?->city?->name,
                    'host' => $match->host->first_name . ' ' . $match->host->last_name,
                    'pitch' => $match->pitch->name,
                    'price_per_hour' => $pricePerHour,
                    'total_price' => $totalPrice,
                    'time_left' => 'finished',
                    'visibility' => $match->visibility
                ];
            })
        ]);
    }

    public function getOpenMatchesAndDetails()
    {
        $openMatches = Matche::with([
            'pitch:id,name,city_id,price_per_hour,format',
            'pitch.city:id,name',
            'host:id,first_name,last_name',
            'players' => function ($query) {
                $query->select('users.id', 'users.first_name', 'users.last_name', 'match_players.team', 'match_players.joined_at', 'match_players.is_confirmed');
            }
        ])
            ->withCount('players')
            ->whereIn('match_status', ['scheduled', 'ongoing'])
            ->get();

        return response()->json([
            'openMatches' => $openMatches->map(function ($match) {
                $startDateTime = Carbon::parse($match->match_date)->setTimeFromTimeString($match->start_time);
                $now = Carbon::now();

                if ($startDateTime->isFuture()) {
                    $diffInMinutes = (int) $now->diffInMinutes($startDateTime);

                    if ($diffInMinutes < 60) {
                        $timeLeft = "in $diffInMinutes minutes";
                    } elseif ($diffInMinutes < 1440) {
                        $diffInHours = (int) $now->diffInHours($startDateTime);
                        $timeLeft = "in $diffInHours hours";
                    } else {
                        $diffInDays = (int) $now->diffInDays($startDateTime);
                        $timeLeft = "in $diffInDays days";
                    }
                } else {
                    $timeLeft = "started";
                }

                $pricePerHour = $match->pitch?->price_per_hour ?? 0;
                $totalPrice = $match->duration_hours * $pricePerHour;

                $players = $match->players->map(function ($player) {
                    return [
                        'id' => $player->id,
                        'name' => $player->first_name . ' ' . $player->last_name,
                        'team' => $player->pivot->team,
                        'joined_at' => $player->pivot->joined_at,
                        'is_confirmed' => $player->pivot->is_confirmed,
                    ];
                });

                return [
                    'id' => $match->id,
                    'match_code' => $match->match_code,
                    'match_date' => $match->match_date,
                    'start_time' => $match->start_time,
                    'end_time' => $match->end_time,
                    'duration_hours' => $match->duration_hours,
                    'max_players' => $match->max_players,
                    'match_status' => $match->match_status,
                    'players_count' => $match->players_count,
                    'city' => $match->pitch?->city?->name,
                    'host' => $match->host->first_name . ' ' . $match->host->last_name,
                    'pitch' => $match->pitch->name,
                    'price_per_hour' => $pricePerHour,
                    'time_left' => $timeLeft,
                    'total_price' => $totalPrice,
                    'visibility' => $match->visibility,
                    'players' => $players,
                    'format' => $match->pitch->format
                ];
            }),
        ]);
    }

    public function getMatchDetails($id)
    {
        $match = Matche::with([
            'pitch:id,name,city_id,price_per_hour,format',
            'pitch.city:id,name',
            'host:id,first_name,last_name',
            'players' => function ($query) {
                $query->select('users.id', 'users.first_name', 'users.last_name', 'match_players.team', 'match_players.joined_at', 'match_players.is_confirmed');
            },
            'result:id,match_id,team_a_score,team_b_score,result,notes'
        ])
            ->withCount('players')
            ->where('match_code', $id)
            ->first();

        if (!$match) {
            return response()->json(['message' => 'Match not found'], 404);
        }



        $pricePerHour = $match->pitch?->price_per_hour ?? 0;
        $totalPrice = $match->duration_hours * $pricePerHour;

        $players = $match->players->map(function ($player) {
            return [
                'id' => $player->id,
                'name' => $player->first_name . ' ' . $player->last_name,
                'team' => $player->pivot->team,
                'joined_at' => $player->pivot->joined_at,
                'is_confirmed' => $player->pivot->is_confirmed,
            ];
        });

        $matchResult = $match->result;
        $resultDisplay = $matchResult
            ? $matchResult->team_a_score . ' : ' . $matchResult->team_b_score
            : '-:-';

        return response()->json([
            'match' => [
                'id' => $match->id,
                'match_code' => $match->match_code,
                'match_date' => $match->match_date,
                'start_time' => $match->start_time,
                'end_time' => $match->end_time,
                'duration_hours' => $match->duration_hours,
                'max_players' => $match->max_players,
                'match_status' => $match->match_status,
                'players_count' => $match->players_count,
                'city' => $match->pitch?->city?->name,
                'host' => $match->host->first_name . ' ' . $match->host->last_name,
                'pitch' => $match->pitch->name,
                'price_per_hour' => $pricePerHour,
                'result' => $resultDisplay,
                'total_price' => $totalPrice,
                'visibility' => $match->visibility,
                'players' => $players,
                'format' => $match->pitch->format,
                'is_room_closed' => $match->is_room_closed,
                'custom_size' => $match->custom_size,
                'password' => $match->password,
                'host_id' => $match->host->id,
            ],
        ]);
    }
    public function joinTeam(Request $request, $match_code)
    {
        try {
            $request->validate([
                'player_id' => 'required|exists:users,id',
                'team' => 'required|in:A,B'
            ]);

            // Find match by match_code instead of ID
            $match = \App\Models\Matche::where('match_code', $match_code)->firstOrFail();

            if ($match->match_status !== 'scheduled') {
                return response()->json([
                    'success' => false,
                    'message' => 'Match is not available for joining'
                ], 400);
            }

            // Use match->id for match_id in database operations
            $existingPlayer = \App\Models\MatchPlayer::where('match_id', $match->id)
                ->where('player_id', $request->player_id)
                ->first();

            if ($existingPlayer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Player is already in this match'
                ], 400);
            }

            $teamCount = \App\Models\MatchPlayer::where('match_id', $match->id)
                ->where('team', $request->team)
                ->count();

            $maxPerTeam = $match->max_players / 2;
            if ($teamCount >= $maxPerTeam) {
                return response()->json([
                    'success' => false,
                    'message' => 'Team is full'
                ], 400);
            }

            // Add player to team using numeric match_id
            $matchPlayer = \App\Models\MatchPlayer::create([
                'match_id' => $match->id,
                'player_id' => $request->player_id,
                'team' => $request->team,
                'joined_at' => now(),
                'is_confirmed' => false
            ]);

            // Get updated match data using match_code
            $updatedMatch = $this->getMatchDetails($match_code);
            \Log::info('Join Team: Match Code', ['match_code' => $match_code]);
            \Log::info('Join Team: Updated Match Response', ['data' => $updatedMatch]);

            // Check if getMatchDetails returned an error response
            if ($updatedMatch->getStatusCode() !== 200) {
                \Log::error('getMatchDetails failed:', ['response' => $updatedMatch->getData()]);
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to fetch updated match details'
                ], 500);
            }

            $matchData = $updatedMatch->getData();
            \Log::info('Join Team: Match Data', ['data' => $matchData]);

            return response()->json([
                'success' => true,
                'message' => 'Successfully joined team',
                'match' => $matchData->match
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Join Team Error:', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'message' => 'Error joining team: ' . $e->getMessage()
            ], 500);
        }
    }
    public function leaveTeam(Request $request, $match_code)
    {
        try {
            $request->validate([
                'player_id' => 'required|exists:users,id',
                'team' => 'required|in:A,B'
            ]);

            // Find match by match_code instead of ID
            $match = \App\Models\Matche::where('match_code', $match_code)->firstOrFail();

            if ($match->match_status !== 'scheduled') {
                return response()->json([
                    'success' => false,
                    'message' => 'Match is not available for leaving'
                ], 400);
            }

            // Find the player's participation record
            $matchPlayer = \App\Models\MatchPlayer::where('match_id', $match->id)
                ->where('player_id', $request->player_id)
                ->where('team', $request->team)
                ->first();

            if (!$matchPlayer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Player is not in this team'
                ], 400);
            }

            // Delete the player's participation record
            $matchPlayer->delete();

            // Get updated match data
            $updatedMatch = $this->getMatchDetails($match_code);

            // Check if getMatchDetails returned an error response
            if ($updatedMatch->getStatusCode() !== 200) {
                \Log::error('getMatchDetails failed:', ['response' => $updatedMatch->getData()]);
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to fetch updated match details'
                ], 500);
            }

            $matchData = $updatedMatch->getData();
            \Log::info('Leave Team: Match Data', ['data' => $matchData]);

            return response()->json([
                'success' => true,
                'message' => 'Successfully left team',
                'match' => $matchData->match
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Leave Team Error:', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'message' => 'Error leaving team: ' . $e->getMessage()
            ], 500);
        }
    }

    public function updateSettings(Request $request, $matchId)
    {
        $match = Matche::with('pitch')->where('match_code', $matchId)->firstOrFail();

        $teamAPlayers = $match->players()->where('team', 'A')->count();
        $teamBPlayers = $match->players()->where('team', 'B')->count();

        $formatParts = explode('v', $match->pitch->format);
        if (!isset($formatParts[0]) || !isset($formatParts[1]) || !is_numeric($formatParts[0]) || !is_numeric($formatParts[1])) {
            \Log::error("Invalid pitch format for match {$matchId}: {$match->pitch->format}");
            return response()->json(['success' => false, 'message' => 'Invalid pitch format'], 400);
        }
        $maxTeamSize = (int)$formatParts[0];

        \Log::debug("Updating settings for match {$matchId}: pitch_format={$match->pitch->format}, maxTeamSize={$maxTeamSize}, teamAPlayers={$teamAPlayers}, teamBPlayers={$teamBPlayers}, custom_size={$request->custom_size}");

        $validated = $request->validate([
            'visibility' => 'required|in:public,private',
            'password' => [
                'nullable',
                'string',
                'min:3',
                'max:6',
                function ($attribute, $value, $fail) use ($request) {
                    if ($request->visibility === 'private' && empty($value)) {
                        $fail('The password field is required when the match is private.');
                    }
                },
            ],
            'custom_size' => [
                'required',
                'string',
                'regex:/^\d+v\d+$/',
                function ($attribute, $value, $fail) use ($teamAPlayers, $teamBPlayers, $maxTeamSize) {
                    $sizes = explode('v', $value);
                    $teamASlots = (int)$sizes[0];
                    $teamBSlots = (int)$sizes[1];

                    if ($teamASlots < $teamAPlayers) {
                        $fail("Team A size must be at least $teamAPlayers to accommodate current players.");
                    }
                    if ($teamBSlots < $teamBPlayers) {
                        $fail("Team B size must be at least $teamBPlayers to accommodate current players.");
                    }
                    if ($teamASlots > $maxTeamSize || $teamBSlots > $maxTeamSize) {
                        $fail("Team sizes cannot exceed $maxTeamSize based on pitch format.");
                    }
                },
            ],
        ]);

        $match->update([
            'visibility' => $validated['visibility'],
            'password' => $validated['password'],
            'custom_size' => $validated['custom_size'],
        ]);

        return response()->json(['success' => true, 'match' => $match]);
    }
    public function getStats($matchCode)
    {
        $match = DB::table('matches')
            ->where('match_code', $matchCode)
            ->select('id')
            ->first();

        if (!$match) {
            return response()->json([
                'match_id' => null,
                'match_code' => $matchCode,
                'match_date' => null,
                'start_time' => null,
                'duration_minutes' => 0,
                'pitch_name' => null,
                'city_name' => null,
                'result' => null,
                'team_a_score' => null,
                'team_b_score' => null,
                'winning_team' => null,
                'mvp' => null,
                'players' => []
            ], 404);
        }

        $matchId = $match->id;

        $matchStats = DB::table('matches')
            ->join('pitches', 'matches.pitch_id', '=', 'pitches.id')
            ->join('cities', 'pitches.city_id', '=', 'cities.id')
            ->leftJoin('match_results', 'matches.id', '=', 'match_results.match_id')
            ->join('match_players', 'matches.id', '=', 'match_players.match_id')
            ->join('users', 'match_players.player_id', '=', 'users.id')
            ->leftJoin('player_stats', function ($join) {
                $join->on('match_players.match_id', '=', 'player_stats.match_id')
                    ->on('match_players.player_id', '=', 'player_stats.player_id');
            })
            ->leftJoin('users as mvp_user', 'match_results.mvp_player_id', '=', 'mvp_user.id')
            ->where('matches.id', $matchId)
            ->select(
                'matches.match_date',
                'matches.start_time',
                'matches.end_time',
                'matches.custom_size',
                'pitches.format',
                'pitches.name as pitch_name',
                'cities.name as city_name',
                'match_results.result',
                'match_results.team_a_score',
                'match_results.team_b_score',
                DB::raw('CONCAT(users.first_name, " ", users.last_name) as player_name'),
                'match_players.id as player_id',
                'match_players.team',
                'match_players.joined_at',
                'match_players.is_confirmed',
                'player_stats.goals',
                'player_stats.assists',
                'users.photo as player_photo',
                DB::raw('CONCAT(mvp_user.first_name, " ", mvp_user.last_name) as mvp_name'),
                DB::raw('IFNULL(TIMESTAMPDIFF(MINUTE, matches.start_time, matches.end_time), 0) as duration_minutes'),
                DB::raw('CASE WHEN match_players.player_id = match_results.mvp_player_id THEN 1 ELSE 0 END as is_mvp')
            )
            ->get();

        // Initialize result
        $result = [
            'match_id' => $matchId,
            'match_code' => $matchCode,
            'match_date' => null,
            'start_time' => null,
            'duration_minutes' => 0,
            'pitch_name' => null,
            'city_name' => null,
            'result' => null,
            'team_a_score' => null,
            'team_b_score' => null,
            'winning_team' => null,
            'mvp' => null,
            'players' => []
        ];

        // Check if matchStats is empty
        if ($matchStats->isEmpty()) {
            return response()->json($result);
        }

        // Process team sizes
        $teamA = [];
        $teamB = [];
        $format = $matchStats->first()->format ?? '5v5';
        $customSize = $matchStats->first()->custom_size ?? $format;
        [$formatTeamASize, $formatTeamBSize] = array_map('intval', explode('v', $format));
        [$customTeamASize, $customTeamBSize] = array_map('intval', explode('v', $customSize));

        // Process match stats
        foreach ($matchStats as $stat) {
            // Set match-level data (only once)
            if (!$result['match_date']) {
                $result['match_date'] = $stat->match_date ? Carbon::parse($stat->match_date)->format('Y-m-d') : null;
                $result['start_time'] = $stat->start_time ? Carbon::parse($stat->start_time)->format('H:i') : null;
                $result['duration_minutes'] = $stat->duration_minutes ?? 0;
                $result['pitch_name'] = $stat->pitch_name;
                $result['city_name'] = $stat->city_name;
                $result['result'] = $stat->result;
                $result['team_a_score'] = $stat->team_a_score ?? 0;
                $result['team_b_score'] = $stat->team_b_score ?? 0;
                $result['mvp'] = $stat->mvp_name;
                if ($stat->result === 'team_a_win') {
                    $result['winning_team'] = 'Team A';
                } elseif ($stat->result === 'team_b_win') {
                    $result['winning_team'] = 'Team B';
                } else {
                    $result['winning_team'] = 'Draw';
                }
            }

            // Add actual players to their respective teams
            $player = [
                'id' => $stat->player_id,
                'name' => $stat->player_name,
                'team' => $stat->team,
                'joined_at' => $stat->joined_at ? Carbon::parse($stat->joined_at)->format('Y-m-d H:i:s') : null,
                'is_confirmed' => $stat->is_confirmed ? 1 : 0,
                'goals' => $stat->goals ?? 0,
                'assists' => $stat->assists ?? 0,
                'player_photo' => $stat->player_photo,
                'is_mvp' => $stat->is_mvp
            ];

            if ($stat->team === 'A') {
                $teamA[] = $player;
            } else {
                $teamB[] = $player;
            }
        }

        // Add outsider players
        $outsiderTeamASlots = max(0, $formatTeamASize - $customTeamASize);
        $outsiderTeamBSlots = max(0, $formatTeamBSize - $customTeamBSize);
        for ($i = 0; $i < $outsiderTeamASlots; $i++) {
            $teamA[] = [
                'name' => 'Guest Player',
                'team' => 'A',
                'is_mvp' => 0
            ];
        }
        for ($i = 0; $i < $outsiderTeamBSlots; $i++) {
            $teamB[] = [
                'name' => 'Guest Player',
                'team' => 'B',
                'is_mvp' => 0
            ];
        }

        // Add empty slots
        $emptyTeamASlots = max(0, $customTeamASize - count(array_filter($teamA, fn($p) => isset($p['id']))));
        $emptyTeamBSlots = max(0, $customTeamBSize - count(array_filter($teamB, fn($p) => isset($p['id']))));
        for ($i = 0; $i < $emptyTeamASlots; $i++) {
            $teamA[] = [
                'name' => 'Empty',
                'team' => 'A',
                'is_mvp' => 0
            ];
        }
        for ($i = 0; $i < $emptyTeamBSlots; $i++) {
            $teamB[] = [
                'name' => 'Empty',
                'team' => 'B',
                'is_mvp' => 0
            ];
        }

        // Ensure teams have exactly format size
        $teamA = array_slice($teamA, 0, $formatTeamASize);
        $teamB = array_slice($teamB, 0, $formatTeamBSize);

        // Combine teams into players array
        $result['players'] = array_merge($teamA, $teamB);

        return response()->json($result);
    }

    public function book(Request $request)
    {
        Log::info("zzz");

        // Validate the request payload
        $validator = Validator::make($request->all(), [
            'pitch_id' => 'required|exists:pitches,id',
            'host_id' => 'required|exists:users,id',
            'match_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'duration_hours' => 'required|integer|min:1',
            'total_price' => 'required|numeric|min:0',
            'payment_status' => 'required|in:pending,paid,refunded',
            'match_status' => 'required|in:scheduled,ongoing,completed,cancelled',
            'match_code' => 'required|integer|unique:matches,match_code',
            'payment.payment_id' => 'required|string|unique:payments,payment_id',
            'payment.amount' => 'required|numeric|min:0',
            'payment.payment_method' => 'required|in:paypal',
            'payment.status' => 'required|in:pending,completed,failed,refunded',
            'payment.transaction_id' => 'nullable|string',
            'payment.payment_details' => 'nullable|json',
            'payment.paid_at' => 'nullable|date',
        ], [
            'host_id.required' => 'The host ID is required. Please ensure you are logged in.',
            'start_time.date_format' => 'The start time must be in HH:mm format (e.g., 14:00).',
            'end_time.date_format' => 'The end time must be in HH:mm format (e.g., 15:00).',
            'end_time.after' => 'The end time must be after the start time.',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Ensure the authenticated user matches the host_id
        if ($request->user()->id !== $request->host_id) {
            return response()->json(['error' => 'Unauthorized: Host ID does not match authenticated user'], 403);
        }


        // Check pitch availability
        $dayOfWeek = strtolower(date('l', strtotime($request->match_date)));
        $availability = PitchAvailability::where('pitch_id', $request->pitch_id)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_available', true)
            ->first();

        if (!$availability) {
            return response()->json(['error' => 'Pitch is not available on this day'], 409);
        }

        $startTime = new DateTime("1970-01-01 {$request->start_time}");
        $endTime = new DateTime("1970-01-01 {$request->end_time}");
        $availStart = new DateTime("1970-01-01 {$availability->start_time}");
        $availEnd = new DateTime("1970-01-01 {$availability->end_time}");

        if ($startTime < $availStart || $endTime > $availEnd) {
            Log::info($startTime);
            Log::info($availStart);
            Log::info($endTime);
            Log::info($availEnd);
            return response()->json(['error' => 'Selected time slot is outside pitch availability'], 409);
        }

        // Check for overlapping bookings
        $existingMatch = Matche::where('pitch_id', $request->pitch_id)
            ->where('match_date', $request->match_date)
            ->where(function ($query) use ($request) {
                $query->where(function ($q) use ($request) {
                    $q->where('start_time', '<', $request->end_time) // New start_time is before existing end_time
                        ->where('end_time', '>', $request->start_time); // New end_time is after existing start_time
                });
            })
            ->exists();

        if ($existingMatch) {
            Log::error('Time slot already booked', [
                'pitch_id' => $request->pitch_id,
                'match_date' => $request->match_date,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time
            ]);
            return response()->json(['error' => 'Time slot is already booked'], 409);
        }

        // Create match and payment in a transaction
        try {
            return DB::transaction(function () use ($request) {
                // Create match
                $match = Matche::create([
                    'match_code' => $request->match_code,
                    'pitch_id' => $request->pitch_id,
                    'host_id' => $request->host_id,
                    'match_date' => $request->match_date,
                    'start_time' => $request->start_time,
                    'end_time' => $request->end_time,
                    'duration_hours' => $request->duration_hours,
                    'max_players' => $request->input('max_players', 10),
                    'visibility' => $request->input('visibility', 'public'),
                    'total_price' => $request->total_price,
                    'payment_status' => $request->payment_status,
                    'match_status' => $request->match_status,
                    'is_room_closed' => $request->input('is_room_closed', false),
                    'notes' => $request->input('notes'),
                ]);

                Log::info($request->payment['paid_at']);
                Payment::create([
                    'payment_id' => $request->payment['payment_id'],
                    'match_id' => $match->id,
                    'host_id' => $request->host_id,
                    'amount' => $request->payment['amount'],
                    'payment_method' => $request->payment['payment_method'],
                    'status' => $request->payment['status'],
                    'transaction_id' => $request->payment['transaction_id'],
                    'payment_details' => $request->payment['payment_details'],
                    //'paid_at' => $request->payment['paid_at'],
                ]);

                return response()->json([
                    'message' => 'Booking created successfully',
                    'match' => $match,
                    'payment' => [
                        'payment_id' => $request->payment['payment_id'],
                        'status' => $request->payment['status'],
                    ],
                ], 201);
            });
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to create booking: ' . $e->getMessage()], 500);
        }
    }
}
