<?php

return [
    'required' => ':attributeを入力してください。',
    'string' => ':attributeは文字列で入力してください。',
    'email' => '有効なメールアドレスを入力してください。',
    'unique' => 'この:attributeはすでに登録されています。',
    'confirmed' => ':attributeと確認用:attributeが一致しません。',

    'min' => [
        'string' => ':attributeは:min文字以上で入力してください。',
    ],

    'max' => [
        'string' => ':attributeは:max文字以内で入力してください。',
    ],

    'attributes' => [
        'name' => '名前',
        'email' => 'メールアドレス',
        'password' => 'パスワード',
        'password_confirmation' => '確認用パスワード',
    ],
];
