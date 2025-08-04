<?php

namespace App\Http\Controllers;

use App\Http\Resources\PitchResource;
use App\Models\Matche;
use App\Models\Pitch;
use App\Models\PitchAvailability;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PitchController extends Controller
{
    public function getAllPitches()
    {
        $pitches = Pitch::with(['city', 'owner'])
            ->where('is_active', true)
            ->get();

        return PitchResource::collection($pitches);
    }

    public function show(Request $request, $id)
    {
        $date = $request->query('date');
        if (!$date || !Carbon::canBeCreatedFromFormat($date, 'Y-m-d')) {
            $date = Carbon::today()->format('Y-m-d');
        }
        $selectedDate = Carbon::parse($date);
        $dayOfWeek = strtolower($selectedDate->dayName);

        // Fetch pitch with city and images
        $pitch = Pitch::with(['city', 'images'])->findOrFail($id);

        // Fetch availability for the pitch on the selected day
        $availabilities = PitchAvailability::where('pitch_id', $id)
            ->where('day_of_week', $dayOfWeek)
            ->where('is_available', true)
            ->get();

        // Fetch matches for the pitch on the selected date
        $matches = Matche::where('pitch_id', $id)
            ->whereDate('match_date', $selectedDate->format('Y-m-d'))
            ->whereIn('match_status', ['scheduled', 'ongoing'])
            ->get();

        // Generate time slots
        $oneHourSlots = [];
        $twoHourSlots = [];

        foreach ($availabilities as $availability) {
            $start = Carbon::parse($availability->start_time);
            $end = Carbon::parse($availability->end_time);

            // Generate 1-hour slots
            $current = $start->copy();
            while ($current < $end) {
                $slotStart = $current->format('H:i:s');
                $slotEnd = $current->copy()->addHour()->format('H:i:s');

                if ($current->addHour() <= $end) {
                    // Check if slot is reserved
                    $isReserved = $matches->contains(function ($match) use ($slotStart, $slotEnd) {
                        $matchStart = Carbon::parse($match->start_time)->format('H:i:s');
                        $matchEnd = Carbon::parse($match->end_time)->format('H:i:s');
                        return $slotStart < $matchEnd && $slotEnd > $matchStart;
                    });

                    if (!$isReserved) {
                        $oneHourSlots[] = $current->copy()->subHour()->format('h:i A');
                    }
                }
            }

            // Generate 2-hour slots
            $current = $start->copy();
            while ($current < $end) {
                $slotStart = $current->format('H:i:s');
                $slotEnd = $current->copy()->addHours(2)->format('H:i:s');

                if ($current->copy()->addHours(2) <= $end) {
                    // Check if both hours are available
                    $isReserved = $matches->contains(function ($match) use ($slotStart, $slotEnd) {
                        $matchStart = Carbon::parse($match->start_time)->format('H:i:s');
                        $matchEnd = Carbon::parse($match->end_time)->format('H:i:s');
                        return $slotStart < $matchEnd && $slotEnd > $matchStart;
                    });

                    if (!$isReserved) {
                        $twoHourSlots[] = $current->format('h:i A') . ' - ' . $current->copy()->addHours(2)->format('h:i A');
                    }
                }
                $current->addHour();
            }
        }

        // Format pitch data
        $pitchData = [
            'id' => $pitch->id,
            'name' => $pitch->name,
            'description' => $pitch->description,
            'address' => $pitch->address,
            'owner_email' => $pitch->user->email,
            'owner_phone' => $pitch->user->phone,
            'format' => $pitch->format,
            'seating_available' => $pitch->seating_available,
            'surface_type' => $pitch->surface_type,
            'has_cameras' => $pitch->cameras,
            'sheltered' => $pitch->sheltered,
            'city' => ['name' => $pitch->city ? $pitch->city->name : 'Unknown'],
            'price_per_hour' => number_format($pitch->price_per_hour, 2),
            'facilities' => $pitch->facilities ?? [],
            'photos' => $pitch->images->pluck('image_path')->toArray() ?: ($pitch->photo ? [$pitch->photo] : []),
        ];

        return response()->json([
            'pitch' => $pitchData,
            'timeSlots' => [
                'oneHourSlots' => array_unique($oneHourSlots),
                'twoHourSlots' => array_unique($twoHourSlots),
            ],
        ]);
    }

    public function update(Request $request, $pitchId)
    {

        // Verify user is authenticated
        $user = Auth::user();
        if (!$user) {

            return response()->json([
                'error' => 'Unauthenticated. Please ensure you are logged in.'
            ], 401);
        }

        // Verify user has pitch_owner role
        if (!$user->roles()->where('name', 'pitch_owner')->exists()) {
            return response()->json([
                'error' => 'Unauthorized. Only pitch owners can update pitches.'
            ], 403);
        }

        // Check if pitch exists and belongs to user
        $pitch = DB::table('pitches')->where('id', $pitchId)->where('owner_id', $user->id)->first();
        if (!$pitch) {

            return response()->json([
                'error' => 'Pitch not found or you do not have permission to update it.'
            ], 404);
        }

        // Validate request data
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price_per_hour' => 'required|numeric|min:0',
            'format' => 'required|in:5v5,7v7,11v11',
            'surface_type' => 'required|in:artificial,natural,futsal',
            'is_active' => 'required|boolean',
            'sheltered' => 'required|boolean',
            'cameras' => 'required|boolean',
            'seating_available' => 'required|boolean',
            'main_image' => 'nullable|string', // Base64 or existing path
            'additional_images' => 'nullable|array|max:5',
            'additional_images.*' => 'string', // Base64 or existing path
            'availability' => 'required|array',
            'availability.*.day_of_week' => 'required|in:sunday,monday,tuesday,wednesday,thursday,friday,saturday',
            'availability.*.start_time' => 'required|date_format:H:i:s',
            'availability.*.end_time' => 'required|date_format:H:i:s',
            'availability.*.is_available' => 'required|boolean',
            'facilities' => 'nullable|array',
            'facilities.*' => 'string|max:255',
        ]);

        // Start a transaction
        DB::beginTransaction();
        try {
            // Handle main image
            $mainImagePath = $pitch->photo;
            if ($validated['main_image'] && Str::startsWith($validated['main_image'], 'data:image')) {
                // Decode base64 main image
                $imageData = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $validated['main_image']));
                $filename = 'pitch_' . $pitchId . '_' . time() . '.jpeg';
                Storage::disk('public')->put('pitches/images/' . $filename, $imageData);
                $mainImagePath = $filename;
            } elseif ($validated['main_image'] && !Str::startsWith($validated['main_image'], 'data:image')) {
                $mainImagePath = $validated['main_image'];
            }

            // Update pitch
            DB::table('pitches')->where('id', $pitchId)->update([
                'name' => $validated['name'],
                'address' => $validated['address'],
                'description' => $validated['description'],
                'price_per_hour' => $validated['price_per_hour'],
                'format' => $validated['format'],
                'surface_type' => $validated['surface_type'],
                'is_active' => $validated['is_active'],
                'sheltered' => $validated['sheltered'],
                'cameras' => $validated['cameras'],
                'seating_available' => $validated['seating_available'],
                'photo' => $mainImagePath,
                'facilities' => !empty($validated['facilities']) ? json_encode($validated['facilities']) : null,
                'updated_at' => now(),
            ]);

            // Update pitch availability
            DB::table('pitch_availability')->where('pitch_id', $pitchId)->delete();
            foreach ($validated['availability'] as $avail) {
                if ($avail['is_available']) {
                    DB::table('pitch_availability')->insert([
                        'pitch_id' => $pitchId,
                        'day_of_week' => $avail['day_of_week'],
                        'start_time' => $avail['start_time'],
                        'end_time' => $avail['end_time'],
                        'is_available' => $avail['is_available'],
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            // Update pitch images
            DB::table('pitch_images')->where('pitch_id', $pitchId)->delete();
            if (!empty($validated['additional_images'])) {
                foreach ($validated['additional_images'] as $image) {
                    $imagePath = $image;
                    if (Str::startsWith($image, 'data:image')) {
                        // Decode base64 additional image
                        $imageData = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $image));
                        $filename = 'pitch_' . $pitchId . '_' . time() . '_' . uniqid() . '.jpeg';
                        Storage::disk('public')->put('pitches/images/' . $filename, $imageData);
                        $imagePath = $filename;
                    }
                    DB::table('pitch_images')->insert([
                        'pitch_id' => $pitchId,
                        'image_path' => $imagePath,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            DB::commit();
            return response()->json([
                'message' => 'Pitch updated successfully',
                'pitch_id' => $pitchId,
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'error' => 'Failed to update pitch: ' . $e->getMessage(),
            ], 500);
        }
    }
}
