<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreScoreRequest;
use App\Models\Score;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;

class ScoreController extends Controller
{
    public function store(StoreScoreRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = $request->user();

        try {
            $user->scores()->create($validated);
        } catch (UniqueConstraintViolationException $e) {
            $existingScore = Score::where(
                'play_id',
                $validated['play_id']
            )->first();

            if ($existingScore === null) {
                throw $e;
            }

            if (
                (int) $existingScore->user_id === (int) $user->id
                && $existingScore->score === (int) $validated['score']
                && $existingScore->result === $validated['result']
            ) {
                return response()->json([
                    'message' => 'Score already saved.',
                ], 200);
            }

            return response()->json([
                'message' => 'Score conflict.',
            ], 409);
        }

        return response()->json([
            'message' => 'Score saved successfully.',
        ], 201);
    }
}
