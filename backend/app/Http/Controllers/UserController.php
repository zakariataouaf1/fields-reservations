<?php

namespace App\Http\Controllers;

use App\Models\Matche;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function isHost($matchId, $userId)
    {
        $match = Matche::where('match_code', $matchId)->first();

        if (!$match) {
            return response()->json(['isHost' => false]);
        }

        $isHost = $match->host_id == $userId;

        return response()->json(['isHost' => $isHost]);
    }
}
