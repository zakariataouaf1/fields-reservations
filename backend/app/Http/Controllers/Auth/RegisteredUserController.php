<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;

class RegisteredUserController extends Controller
{
    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): Response
    {
        try {
            $request->validate([
                'first_name' => ['required', 'string', 'max:255'],
                'last_name' => ['required', 'string', 'max:255'],
                'username' => ['required', 'string', 'max:255', 'unique:users,username'],
                'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
                'phone' => ['nullable', 'string', 'max:255'],
                'password' => ['required', 'confirmed', Rules\Password::defaults()],
                'user_type' => ['required', Rule::in(['admin', 'pitch_owner', 'player'])],
                'position' => ['nullable', 'string', 'max:255'],
                'specific_position' => ['nullable', 'string', 'max:255'],
                'nationality_code' => ['nullable', 'string', 'max:5'],
                'height' => ['nullable', 'integer', 'min:100', 'max:250'],
                'weight' => ['nullable', 'integer', 'min:30', 'max:200'],
                'preferred_foot' => ['nullable', Rule::in(['right', 'left', 'both'])],
                'birth_date' => ['nullable', 'date', 'before:today'],
                'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'], // NEW

            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('Validation failed:', $e->errors());
            throw $e; // rethrow so Laravel still returns 422 with errors
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('users/images', 'public');
        }


        $user = User::create([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'username' => $request->username,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => Hash::make($request->password),
            'position' => $request->position,
            'specific_position' => $request->specific_position,
            'nationality_code' => $request->nationality_code,
            'height' => $request->height,
            'weight' => $request->weight,
            'preferred_foot' => $request->preferred_foot,
            'birth_date' => $request->birth_date,
            'is_active' => true,
            'photo' => $imagePath, // save path

        ]);

        $playerRole = \App\Models\Role::where('name', 'player')->first();
        if ($playerRole) {
            \App\Models\RoleUser::create([
                'user_id' => $user->id,
                'role_id' => $playerRole->id,
            ]);
        }

        event(new Registered($user));

        Auth::login($user);

        return response()->noContent();
    }
}
