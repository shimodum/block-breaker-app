<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreScoreRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'play_id' => ['required', 'uuid'],
            'score' => ['required', 'integer', 'min:0', 'max:400', 'multiple_of:10'],
            'result' => ['required', 'string', 'in:game_over,game_clear'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $score = (int) $this->input('score');
                $result = $this->input('result');

                if ($result === 'game_clear' && $score !== 400) {
                    $validator->errors()->add(
                        'score',
                        'ゲームクリア時のスコアは400点である必要があります。'
                    );
                }

                if ($result === 'game_over' && $score === 400) {
                    $validator->errors()->add(
                        'score',
                        'ゲームオーバー時のスコアは390点以下である必要があります。'
                    );
                }
            },
        ];
    }
}
