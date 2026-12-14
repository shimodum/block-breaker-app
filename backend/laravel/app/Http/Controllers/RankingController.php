<?php

namespace App\Http\Controllers;

use App\Services\RankingService;
use Illuminate\Http\Response;
use RuntimeException;

class RankingController extends Controller
{
    public function index(RankingService $rankingService): Response
    {
        try {
            $rankings = $rankingService->getRankings();
        } catch (RuntimeException $e) {
            return response()->view('ranking', [
                'rankings' => [],
                'hasError' => true,
            ], 503);
        }

        return response()->view('ranking', [
            'rankings' => $rankings,
            'hasError' => false,
        ]);
    }
}
