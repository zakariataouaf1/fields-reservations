<?php

namespace App\Http\Controllers;

use App\Models\Tournament;
use App\Models\TournamentGroup;
use App\Models\TournamentGroupMatchSchedule;
use App\Models\TournamentGroupStanding;
use App\Models\TournamentGroupTeam;
use App\Models\TournamentMatch;
use App\Models\TournamentRound;
use App\Models\TournamentTeam;
use Illuminate\Http\Request;

class TournamentController extends Controller
{
    public function getUpcomingTournaments(Request $request)
    {
        try {
            $tournaments = Tournament::select([
                'tournaments.id',
                'tournaments.name',
                'tournaments.tournament_image',
                'tournaments.status',
                'tournaments.max_teams',
                'tournaments.team_size',
                'cities.name as city',
                'tournaments.tournament_start'
            ])
                ->join('pitches', 'tournaments.pitch_id', '=', 'pitches.id')
                ->join('cities', 'pitches.city_id', '=', 'cities.id')
                ->where('tournaments.status', 'pending')
                ->get();

            // Fetch pending team counts
            $pendingTeamCounts = TournamentTeam::select('tournament_id', \DB::raw('COUNT(*) as pending_team_count'))
                ->where('status', 'pending')
                ->groupBy('tournament_id')
                ->pluck('pending_team_count', 'tournament_id')
                ->toArray();

            $result = $tournaments->map(function ($tournament) use ($pendingTeamCounts) {
                return [
                    'id' => $tournament->id,
                    'name' => $tournament->name,
                    'image' => $tournament->tournament_image,
                    'status' => $tournament->status,
                    'max_teams' => $tournament->max_teams,
                    'team_size' => $tournament->team_size,
                    'city' => $tournament->city,
                    'total_joined_teams' => $pendingTeamCounts[$tournament->id] ?? 0,
                    'start_date' => \Carbon\Carbon::parse($tournament->tournament_start)->format('Y-m-d'),
                ];
            })->toArray();

            \Log::info('Fetched upcoming tournaments', ['count' => count($result), 'tournaments' => $result]);

            return response()->json([
                'data' => $result,
                'message' => 'Upcoming tournaments fetched successfully',
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Failed to fetch upcoming tournaments: {$e->getMessage()}", ['exception' => $e]);
            return response()->json([
                'message' => 'Failed to fetch upcoming tournaments: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function getActiveTournaments(Request $request)
    {
        try {
            $tournaments = Tournament::select([
                'tournaments.id',
                'tournaments.name',
                'tournaments.tournament_image',
                'tournaments.status',
                'tournaments.max_teams',
                'tournaments.team_size',
                'cities.name as city',
            ])
                ->join('pitches', 'tournaments.pitch_id', '=', 'pitches.id')
                ->join('cities', 'pitches.city_id', '=', 'cities.id')
                ->whereIn('tournaments.status', ['ongoing', 'registration'])
                ->get();

            // Fetch pending team counts
            $pendingTeamCounts = TournamentTeam::select('tournament_id', \DB::raw('COUNT(*) as pending_team_count'))
                ->where('status', 'pending')
                ->groupBy('tournament_id')
                ->pluck('pending_team_count', 'tournament_id')
                ->toArray();

            $result = $tournaments->map(function ($tournament) use ($pendingTeamCounts) {
                $pendingTeams = $tournament->status === 'registration' ? ($pendingTeamCounts[$tournament->id] ?? 0) : $tournament->max_teams;
                return [
                    'id' => $tournament->id,
                    'name' => $tournament->name,
                    'image' => $tournament->tournament_image,
                    'status' => $tournament->status,
                    'max_teams' => $tournament->max_teams,
                    'team_size' => $tournament->team_size,
                    'city' => $tournament->city,
                    'total_joined_teams' => $pendingTeamCounts[$tournament->id] ?? 0,
                    'start_date' => \Carbon\Carbon::parse($tournament->tournament_start)->format('Y-m-d'),
                ];
            })->toArray();

            \Log::info('Fetched active tournaments', ['count' => count($result), 'tournaments' => $result]);

            return response()->json([
                'data' => $result,
                'message' => 'Active tournaments fetched successfully',
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Failed to fetch active tournaments: {$e->getMessage()}", ['exception' => $e]);
            return response()->json([
                'message' => 'Failed to fetch active tournaments: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function getFinishedTournaments(Request $request)
    {
        try {
            $tournaments = Tournament::select([
                'tournaments.id',
                'tournaments.name',
                'tournaments.tournament_image',

                'tournaments.status',
                'tournaments.max_teams',
                'tournaments.team_size',
                'cities.name as city',
            ])
                ->join('pitches', 'tournaments.pitch_id', '=', 'pitches.id')
                ->join('cities', 'pitches.city_id', '=', 'cities.id')
                ->where('tournaments.status', 'completed')
                ->get();

            $result = $tournaments->map(function ($tournament) {
                return [
                    'id' => $tournament->id,
                    'name' => $tournament->name,
                    'status' => $tournament->status,
                    'image' => $tournament->tournament_image,
                    'max_teams' => $tournament->max_teams,
                    'team_size' => $tournament->team_size,
                    'city' => $tournament->city,
                    'total_joined_teams' => $pendingTeamCounts[$tournament->id] ?? 0,
                    'start_date' => \Carbon\Carbon::parse($tournament->tournament_start)->format('Y-m-d'),
                ];
            })->toArray();

            \Log::info('Fetched finished tournaments', ['count' => count($result), 'tournaments' => $result]);

            return response()->json([
                'data' => $result,
                'message' => 'Finished tournaments fetched successfully',
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Failed to fetch finished tournaments: {$e->getMessage()}", ['exception' => $e]);
            return response()->json([
                'message' => 'Failed to fetch finished tournaments: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function getTournamentById(Request $request, $id)
    {
        try {
            $tournament = Tournament::select([
                'tournaments.id',
                'tournaments.name',
                'tournaments.status',
                'tournaments.max_teams',
                'tournaments.team_size',
                'tournaments.tournament_image',
                'tournaments.has_group_stage',
                'tournaments.registration_start',
                'tournaments.registration_end',
                'tournaments.tournament_start',
                'tournaments.tournament_end',
                'cities.name as city',
            ])
                ->join('pitches', 'tournaments.pitch_id', '=', 'pitches.id')
                ->join('cities', 'pitches.city_id', '=', 'cities.id')
                ->where('tournaments.id', $id)
                ->first();

            if (!$tournament) {
                return response()->json([
                    'message' => 'Tournament not found',
                ], 404);
            }

            // Fetch all teams for the tournament
            $teams = TournamentTeam::select('team_name', 'status')
                ->where('tournament_id', $id)
                ->get()
                ->map(function ($team) {
                    return [
                        'team_name' => $team->team_name,
                        'status' => $team->status,
                    ];
                })->toArray();

            // Fetch approved team count
            $currentTeams = TournamentTeam::where('tournament_id', $id)
                ->where('status', 'pending')
                ->count();

            $result = [
                'id' => $tournament->id,
                'name' => $tournament->name,
                'status' => $tournament->status,
                'max_teams' => $tournament->max_teams,
                'team_size' => $tournament->team_size,
                'tournament_image' => $tournament->tournament_image ?? 'default.jpg',
                'has_group_stage' => $tournament->has_group_stage,
                'registration_start' => $tournament->registration_start,
                'registration_end' => $tournament->registration_end,
                'tournament_start' => $tournament->tournament_start,
                'tournament_end' => $tournament->tournament_end,
                'city' => $tournament->city,
                'current_teams' => $currentTeams,
                'is_filled' => $currentTeams >= $tournament->max_teams,
                'teams' => $teams,
            ];

            \Log::info('Fetched tournament by ID', ['id' => $id, 'tournament' => $result]);

            return response()->json([
                'data' => $result,
                'message' => 'Tournament fetched successfully',
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Failed to fetch tournament by ID: {$e->getMessage()}", ['id' => $id, 'exception' => $e]);
            return response()->json([
                'message' => 'Failed to fetch tournament: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function getPublicEliminationStageData(Request $request, $tournamentId)
    {
        // Validate tournamentId
        if (!$tournamentId || !is_numeric($tournamentId)) {
            \Log::error("Invalid tournament ID provided", ['tournamentId' => $tournamentId]);
            return response()->json(['message' => 'The tournament id field is required.'], 422);
        }

        $tournament = Tournament::where('id', $tournamentId)->first();

        if (!$tournament) {
            \Log::error("Tournament not found", ['tournamentId' => $tournamentId]);
            return response()->json(['message' => 'Tournament not found'], 404);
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

        \Log::info("Public elimination stage data fetched for tournament {$tournament->id}", [
            'elimination_data' => $eliminationData->toArray(),
        ]);

        return response()->json([
            'message' => 'Public elimination stage data retrieved successfully',
            'data' => $eliminationData,
        ]);
    }

    public function getPublicGroupStageData(Request $request, $tournamentId)
    {
        $tournament = Tournament::findOrFail($tournamentId);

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
}
