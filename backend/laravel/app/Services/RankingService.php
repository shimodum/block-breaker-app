<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class RankingService
{
    public function getRankings(): array
    {
        $url = config('services.fastapi.url');

        try {
            $response = Http::connectTimeout(2)
                ->timeout(5)
                ->get($url.'/rankings');

            $response->throw();
        } catch (ConnectionException $e) {
            Log::error('Failed to connect to the ranking API.');

            throw new RuntimeException(
                'Failed to connect to the ranking API.',
                0,
                $e
            );
        } catch (RequestException $e) {
            Log::error('Ranking API returned an HTTP error.', [
                'status' => $e->response->status(),
            ]);

            throw new RuntimeException(
                'Ranking API request failed.',
                0,
                $e
            );
        }

        if (! $response->ok()) {
            Log::error('Unexpected ranking API status.', [
                'status' => $response->status(),
            ]);

            throw new RuntimeException(
                'Unexpected ranking API status.'
            );
        }

        $rankings = $response->json('rankings');

        if (! is_array($rankings) || ! array_is_list($rankings)) {
            Log::error('Invalid ranking API response.');

            throw new RuntimeException(
                'Invalid ranking API response.'
            );
        }

        foreach ($rankings as $ranking) {
            if (
                ! is_array($ranking)
                || ! is_int($ranking['rank'] ?? null)
                || ! is_string($ranking['name'] ?? null)
                || ! is_int($ranking['score'] ?? null)
            ) {
                Log::error('Invalid ranking item.');

                throw new RuntimeException(
                    'Invalid ranking item.'
                );
            }
        }

        return $rankings;
    }
}
