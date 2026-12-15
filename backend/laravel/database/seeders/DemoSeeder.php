<?php

namespace Database\Seeders;

use App\Models\Score;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local')) {
            throw new RuntimeException('DemoSeeder はローカル環境専用です。');
        }

        // 先頭の2人だけがログイン確認用。配列の番号は固定の識別子として使う。
        $players = [
            1 => ['Demo Player 1', [320, 120]],
            2 => ['Demo Player 2', [200, 0]],
            3 => ['Sakura', [400]],
            4 => ['Ryota', [380]],
            5 => ['Haruka', [350]],
            6 => ['Kento', [350]],
            7 => ['Yuki', [290]],
            8 => ['Nana', [260]],
            9 => ['Takumi', [230]],
            10 => ['Aoi', [170]],
            11 => ['Ren', [140]],
            12 => ['Sora', [100]],
        ];

        DB::transaction(function () use ($players) {
            $existing = 0;
            $rows = [];

            foreach ($players as $id => [$name, $points]) {
                $email = "demo{$id}@example.com";
                $user = User::where('email', $email)->first();

                foreach ($points as $index => $score) {
                    $playId = sprintf('bcbe0001-0000-4000-8000-%012d', $id * 10 + $index);
                    $result = $score === 400 ? 'game_clear' : 'game_over';
                    $saved = Score::where('play_id', $playId)->first();

                    if ($user || $saved) {
                        if (! $user || ! $saved || $user->name !== $name
                            || (int) $saved->user_id !== (int) $user->id
                            || $saved->score !== $score || $saved->result !== $result) {
                            throw new RuntimeException("デモ識別子の衝突またはデータ不足です。番号 {$id}");
                        }
                        $existing++;
                    }

                    $rows[$id][] = ['play_id' => $playId, 'score' => $score, 'result' => $result];
                }
            }

            if ($existing > 0) {
                if ($existing !== array_sum(array_map('count', $rows))) {
                    throw new RuntimeException('デモデータが一部だけ存在します。既存データを確認してください。');
                }

                return;
            }

            foreach ($players as $id => [$name]) {
                $user = User::create([
                    'name' => $name,
                    'email' => "demo{$id}@example.com",
                    'password' => Hash::make($id <= 2 ? 'demo1234' : Str::random(40)),
                ]);
                $user->scores()->createMany($rows[$id]);
            }
        });
    }
}
