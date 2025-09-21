<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\ConversationParticipant;
use App\Models\Message;
use App\Models\MessageStatus;
use App\Models\User;
use App\Models\UserChatSetting;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ChatController extends Controller
{
    public function getConversations(Request $request)
    {
        try {
            $user = Auth::user();
            if (!$user) {
                Log::error("getConversations: No authenticated user found");
                return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);
            }

            Log::info("getConversations called for user_id: {$user->id}");

            $conversations = Conversation::whereHas('participants', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })->with(['participants' => function ($query) use ($user) {
                $query->where('users.id', '!=', $user->id); // Fixed SQL ambiguity
            }, 'last_message'])->get();

            Log::info("getConversations: Found {$conversations->count()} conversations for user_id: {$user->id}", [
                'conversations' => $conversations->pluck('id')->toArray(),
            ]);

            $conversations->each(function ($conversation) use ($user) {
                $otherParticipant = $conversation->participants->first();
                if ($otherParticipant) {
                    $conversation->name = trim(($otherParticipant->first_name ?? '') . ' ' . ($otherParticipant->last_name ?? '')) ?: 'Unnamed Chat';
                    $conversation->avatar = strtoupper(substr($otherParticipant->first_name ?? 'U', 0, 1) . substr($otherParticipant->last_name ?? 'N', 0, 1));

                    $lastSeen = UserChatSetting::where('user_id', $otherParticipant->id)
                        ->where('conversation_id', $conversation->id)
                        ->first();

                    $conversation->status = 'Offline'; // Default
                    if ($lastSeen && $lastSeen->last_seen_at !== null) {
                        $lastSeenAt = $lastSeen->last_seen_at instanceof \DateTime
                            ? $lastSeen->last_seen_at
                            : Carbon::parse($lastSeen->last_seen_at);
                        $minutesDiff = now()->diffInMinutes($lastSeenAt, false);
                        $conversation->status = ($minutesDiff >= -5 && $minutesDiff <= 5) ? 'Online' : 'Offline';
                        Log::info("Status for user_id: {$otherParticipant->id}, conversation_id: {$conversation->id}", [
                            'last_seen_at' => $lastSeenAt->toDateTimeString(),
                            'minutesDiff' => $minutesDiff,
                            'status' => $conversation->status,
                        ]);
                    } else {
                        Log::info("Status for user_id: {$otherParticipant->id}, conversation_id: {$conversation->id}, last_seen_at: null, status: Offline");
                    }
                } else {
                    $conversation->name = 'Unnamed Chat';
                    $conversation->avatar = 'UN';
                    $conversation->status = 'Offline';
                    Log::warning("No other participant found for conversation_id: {$conversation->id}");
                }
            });

            return response()->json(['success' => true, 'conversations' => $conversations]);
        } catch (\Exception $e) {
            Log::error("Error in getConversations: {$e->getMessage()}", ['request' => $request->all()]);
            return response()->json(['success' => false, 'message' => 'Server error'], 500);
        }
    }

    public function startConversation(Request $request)
    {
        try {
            $user = Auth::user();
            if (!$user) {
                Log::error("startConversation: No authenticated user found");
                return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);
            }

            $request->validate([
                'recipient_id' => 'required|exists:users,id',
            ]);

            $recipientId = $request->input('recipient_id');
            Log::info("startConversation called for user_id: {$user->id}, recipient_id: {$recipientId}");

            // Check for existing conversation
            $existingConversation = Conversation::where('type', 'private')
                ->whereHas('participants', function ($query) use ($user) {
                    $query->where('user_id', $user->id);
                })
                ->whereHas('participants', function ($query) use ($recipientId) {
                    $query->where('user_id', $recipientId);
                })
                ->with(['participants', 'last_message'])
                ->first();

            if ($existingConversation) {
                Log::info("Existing conversation found: conversation_id: {$existingConversation->id}");
                $existingConversation->name = $existingConversation->name ?? (
                    ($existingConversation->participants->firstWhere('id', '!=', $user->id)->first_name ?? '') . ' ' .
                    ($existingConversation->participants->firstWhere('id', '!=', $user->id)->last_name ?? '')
                ) ?: 'Unnamed Chat';
                return response()->json(['success' => true, 'conversation' => $existingConversation]);
            }

            // Create new conversation
            $conversation = Conversation::create([
                'type' => 'private',
                'name' => null,
                'photo' => null,
                'settings' => null,
            ]);

            // Attach participants
            $conversation->participants()->attach([$user->id, $recipientId], [
                'joined_at' => now(),
                'is_admin' => false,
            ]);

            // Load participants and set name
            $conversation->load(['participants', 'last_message']);
            $otherParticipant = $conversation->participants->firstWhere('id', '!=', $user->id);
            $conversation->name = ($otherParticipant->first_name ?? '') . ' ' . ($otherParticipant->last_name ?? '') ?: 'Unnamed Chat';

            Log::info("New conversation created: conversation_id: {$conversation->id}, participants: {$user->id}, {$recipientId}");

            return response()->json(['success' => true, 'conversation' => $conversation]);
        } catch (\Exception $e) {
            Log::error("Error in startConversation: {$e->getMessage()}", ['request' => $request->all()]);
            return response()->json(['success' => false, 'message' => 'Failed to start conversation'], 500);
        }
    }

    public function updateLastSeen(Request $request)
    {
        try {
            Log::info('updateLastSeen called', $request->all());

            $request->validate([
                'user_id' => 'required|exists:users,id',
                'conversation_id' => 'required|exists:conversations,id',
                'last_seen_at' => 'nullable|date',
            ]);

            $userId = $request->input('user_id');
            $conversationId = $request->input('conversation_id');
            $lastSeenAt = $request->input('last_seen_at');

            Log::info("Processing updateLastSeen for user_id: {$userId}, conversation_id: {$conversationId}, last_seen_at: {$lastSeenAt}");

            $user = User::find($userId);
            if (!$user) {
                Log::error("User not found: {$userId}");
                return response()->json(['success' => false, 'message' => 'User not found'], 404);
            }

            $conversation = Conversation::where('id', $conversationId)
                ->whereHas('participants', function ($query) use ($userId) {
                    $query->where('user_id', $userId);
                })->first();

            if (!$conversation) {
                Log::error("Invalid conversation or user not a participant: user_id={$userId}, conversation_id={$conversationId}");
                return response()->json(['success' => false, 'message' => 'Invalid conversation or user not a participant'], 403);
            }

            $setting = UserChatSetting::updateOrCreate(
                ['user_id' => $userId, 'conversation_id' => $conversationId],
                ['last_seen_at' => $lastSeenAt ?? now()]
            );

            Log::info("last_seen_at updated for user_id: {$userId}, conversation_id: {$conversationId}", ['last_seen_at' => $setting->last_seen_at]);

            return response()->json(['success' => true, 'last_seen_at' => $setting->last_seen_at]);
        } catch (\Exception $e) {
            Log::error("Error in updateLastSeen: {$e->getMessage()}", ['request' => $request->all()]);
            return response()->json(['success' => false, 'message' => 'Server error'], 500);
        }
    }

    // Send a message
    public function sendMessage(Request $request, $conversationId)
    {
        Log::debug('sendMessage API called', [
            'user' => Auth::user() ? Auth::user()->toArray() : null,
            'conversation_id' => $conversationId,
            'request' => $request->all(),
        ]);

        $request->validate([
            'message' => 'required|string|max:5000',
        ]);

        $user = Auth::user();
        if (!$user) {
            Log::error('sendMessage: Unauthenticated user');
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
            ], 401);
        }

        // Verify user is in the conversation and not blocked
        $isParticipant = ConversationParticipant::where('conversation_id', $conversationId)
            ->where('user_id', $user->id)
            ->whereNull('left_at')
            ->exists();

        if (!$isParticipant) {
            Log::error('sendMessage: User not a participant', ['user_id' => $user->id, 'conversation_id' => $conversationId]);
            return response()->json([
                'success' => false,
                'message' => 'You are not a participant in this conversation.',
            ], 403);
        }

        // Check if sender is blocked by any participant
        $blocked = DB::table('blocked_users')
            ->whereIn('blocker_id', function ($query) use ($conversationId) {
                $query->select('user_id')
                    ->from('conversation_participants')
                    ->where('conversation_id', $conversationId);
            })
            ->where('blocked_id', $user->id)
            ->exists();

        if ($blocked) {
            Log::error('sendMessage: User is blocked', ['user_id' => $user->id, 'conversation_id' => $conversationId]);
            return response()->json([
                'success' => false,
                'message' => 'You are blocked by one or more participants.',
            ], 403);
        }

        // Create message
        $message = Message::create([
            'conversation_id' => $conversationId,
            'sender_id' => $user->id,
            'message' => $request->message,
            'message_type' => 'text',
            'created_at' => now(),
        ]);

        Log::debug('sendMessage: Message created', ['message_id' => $message->id]);

        // Create message status for all participants except sender
        $participants = ConversationParticipant::where('conversation_id', $conversationId)
            ->where('user_id', '!=', $user->id)
            ->whereNull('left_at')
            ->get();

        foreach ($participants as $participant) {
            MessageStatus::create([
                'message_id' => $message->id,
                'user_id' => $participant->user_id,
                'status' => 'sent',
                'status_updated_at' => now(),
            ]);
        }

        Log::debug('sendMessage: Message statuses created', ['message_id' => $message->id]);

        return response()->json([
            'success' => true,
            'message' => [
                'id' => $message->id,
                'conversation_id' => $message->conversation_id,
                'sender_id' => $message->sender_id,
                'sender_name' => $user->first_name && $user->last_name
                    ? $user->first_name . ' ' . $user->last_name
                    : $user->username ?? 'Unknown',
                'message' => $message->message,
                'message_type' => $message->message_type,
                'created_at' => $message->created_at->toDateTimeString(),
            ],
        ]);
    }

    // Fetch messages for a conversation
    public function getMessages($conversationId)
    {
        Log::debug('getMessages API called', [
            'user' => Auth::user() ? Auth::user()->toArray() : null,
            'conversation_id' => $conversationId,
        ]);

        $user = Auth::user();
        if (!$user) {
            Log::error('getMessages: Unauthenticated user');
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated',
            ], 401);
        }

        // Verify user is in the conversation
        $isParticipant = ConversationParticipant::where('conversation_id', $conversationId)
            ->where('user_id', $user->id)
            ->whereNull('left_at')
            ->exists();

        if (!$isParticipant) {
            Log::error('getMessages: User not a participant', [
                'user_id' => $user->id,
                'conversation_id' => $conversationId,
            ]);
            return response()->json([
                'success' => false,
                'message' => 'You are not a participant in this conversation.',
            ], 403);
        }

        $messages = Message::where('conversation_id', $conversationId)
            ->with(['sender' => function ($query) {
                $query->select('id', 'first_name', 'last_name', 'username');
            }])
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(function ($message) {
                return [
                    'id' => $message->id,
                    'conversation_id' => $message->conversation_id,
                    'sender_id' => $message->sender_id,
                    'sender_name' => $message->sender->first_name && $message->sender->last_name
                        ? $message->sender->first_name . ' ' . $message->sender->last_name
                        : $message->sender->username ?? 'Unknown',
                    'message' => $message->message,
                    'message_type' => $message->message_type,
                    'created_at' => $message->created_at->toDateTimeString(),
                ];
            });

        Log::debug('getMessages: Messages fetched', [
            'conversation_id' => $conversationId,
            'message_count' => $messages->count(),
        ]);

        return response()->json([
            'success' => true,
            'messages' => $messages->toArray(),
        ]);
    }
}
