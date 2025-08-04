<?php

namespace App\Http\Controllers;

use App\Models\Matche;
use App\Models\MatchMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MatchMessageController extends Controller
{
    public function store(Request $request, $matchId)
    {
        try {
            $validator = Validator::make($request->all(), [
                'user_id' => 'required|exists:users,id',
                'message' => 'required|string|max:1000',
                'sender_name' => 'required|string|max:255',
                'avatar' => 'required|string|max:10',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation error',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Check if match exists
            $match = Matche::where('match_code', $matchId)->first();
            if (!$match) {
                return response()->json([
                    'success' => false,
                    'message' => 'Match not found'
                ], 404);
            }

            // Create the message
            $message = MatchMessage::create([
                'match_id' => $matchId,
                'user_id' => $request->user_id,
                'sender_name' => $request->sender_name,
                'message' => $request->message,
                'avatar' => $request->avatar,
            ]);

            return response()->json([
                'success' => true,
                'message' => $message,
                'status' => 'Message sent successfully'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send message: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all messages for a match
     */
    public function index($matchId)
    {
        try {
            // Check if match exists
            $match = Matche::where('match_code', $matchId)->first();
            if (!$match) {
                return response()->json([
                    'success' => false,
                    'message' => 'Match not found'
                ], 404);
            }

            // Get messages ordered by creation time
            $messages = MatchMessage::where('match_id', $matchId)
                ->orderBy('created_at', 'asc')
                ->get();

            return response()->json([
                'success' => true,
                'messages' => $messages,
                'total' => $messages->count()
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load messages: ' . $e->getMessage()
            ], 500);
        }
    }
}
