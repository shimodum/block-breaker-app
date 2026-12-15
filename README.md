# BLOCK BREAKER

ブラウザで遊べるブロック崩しゲームです。ゲストでもすぐにプレイできます。

ログインするとゲーム終了時にスコアが保存され、各プレイヤーの最高点で順位を決め、上位10人を表示します。

[初回セットアップ](#初回セットアップ) ｜ [デモアカウント](#デモアカウント) ｜ [要件定義書](docs/requirements.md) ｜ [総合テスト項目](docs/test-cases.md)

## ゲーム画面

![プレイ中のゲーム画面。60点、残りライフ3](docs/images/game.png)

<details>
<summary><strong>ホーム・ゲームオーバー・ランキング</strong>（クリックで表示）</summary>

### ホーム

![ゲスト向けのホーム画面](docs/images/home.png)

### ゲームオーバー

![80点の保存に成功し、再挑戦などのボタンが表示された画面](docs/images/game_over.png)

### ランキング

![デモデータ投入直後の上位10人。350点の2人が同率3位](docs/images/ranking.png)

</details>

## 遊び方

ホームで「PLAY GAME」を選び、ゲーム画面で「START」を押します。

ライフは3つです。ブロックを1個壊すと10点入り、全40個を壊すと400点でクリアです。

| 操作 | 動作 |
| --- | --- |
| ← / → またはマウス | パドルを移動。端に当てるほどボールが斜めに反射 |
| Space | 一時停止・再開。BGMも停止位置から再開 |
| R | 最初から再挑戦。途中のスコアは保存されません |
| 終了後のボタン | 再挑戦・ランキング・ホームへ移動 |

PC向けのゲームです。スマートフォンのタッチ操作には対応していません。

## 開発目的と構成

JavaScriptでゲームの動きを実装し、Laravelで保存したプレイ結果をFastAPIで集計する流れを学ぶために作成しました。

| 技術 | 役割 |
| --- | --- |
| JavaScript / Canvas API / Web Audio API | 描画、衝突判定、効果音、BGMの再生 |
| PHP 8.3 / Laravel 13 / Blade / Fortify | 画面表示、ユーザー認証、スコアの検証と保存 |
| Python 3.13 / FastAPI | プレイヤー別の最高点と順位をJSONで返すAPI |
| MySQL 8.4 | ユーザー情報とプレイ結果の保存 |
| Docker Compose | ローカル環境の構築 |

```mermaid
flowchart LR
    B[ブラウザ] -->|画面表示・POST /scores| L[Laravel]
    L -->|GET /rankings| F[FastAPI]
    L -->|ユーザー・スコアの読み書き| D[(MySQL)]
    F -->|ランキング集計・読み取り専用| D
```

### 実装上の工夫

- Web Audio APIで効果音とBGMを生成しています。BGMはベートーヴェン作曲「エリーゼのために」の冒頭を8bit風にアレンジしました。
- プレイごとにUUIDを発行し、同じ結果が再送されても重複して保存されないようにしました。
- 保存中に再挑戦しても、前のゲームの保存結果が新しい画面に表示されないようにしました。
- ランキングは同点を同順位とし、次の順位を飛ばします。同点のプレイヤーはユーザーID順に並べます。

得点はブラウザで計算します。サーバー側では点数と終了結果の整合性を確認しますが、プレイ内容を再現しての検証は行いません。

<details>
<summary><strong>ER図</strong>（クリックで表示）</summary>

```mermaid
erDiagram
    users ||--o{ scores : "プレイ結果を持つ"
    users {
        bigint id PK
        string name
        string email UK
    }
    scores {
        bigint id PK
        bigint user_id FK
        uuid play_id UK
        smallint score
        string result
    }
```

1人のユーザーが複数のプレイ結果を持てます。ランキングには各ユーザーの最高点を使います。

</details>

<details>
<summary><strong>ディレクトリ構成</strong>（クリックで表示）</summary>

```text
block-breaker-app/
├── compose.yaml
├── docker/                       # コンテナのビルド設定
├── backend/
│   ├── laravel/
│   │   ├── routes/web.php        # 画面とスコア保存のルート
│   │   ├── app/Http/Controllers/
│   │   │   ├── ScoreController.php    # スコア保存
│   │   │   └── RankingController.php  # ランキング取得・表示
│   │   ├── app/Http/Requests/StoreScoreRequest.php  # 得点と終了結果の検証
│   │   ├── app/Services/RankingService.php          # FastAPIとの通信・応答検証
│   │   ├── resources/views/      # Bladeテンプレート
│   │   ├── public/js/game.js     # ゲーム進行・描画・音声
│   │   └── database/seeders/     # デモデータの投入
│   └── fastapi/app/
│       ├── main.py               # APIの入口
│       ├── database.py           # DB接続
│       ├── schemas.py            # APIの応答形式
│       └── rankings.py           # ランキング集計
└── docs/                         # 要件定義書・総合テスト項目
```

</details>

## 初回セットアップ

Docker と Docker Compose v2 を使用します。事前に8000番（Laravel）と8001番（FastAPI）のポートが空いていることを確認してください。

外部サービスのAPIキーは不要です。Laravelの `APP_KEY` は以下の手順で生成します。

以下は新規クローン用です。既存環境の環境変数やアプリキーは保持してください。

~~~bash
git clone https://github.com/shimodum/block-breaker-app.git
cd block-breaker-app
cp .env.example .env
cp backend/laravel/.env.example backend/laravel/.env
cp backend/fastapi/.env.example backend/fastapi/.env
~~~

DB名とユーザー名はサンプルのまま、パスワードを以下のとおり設定します。各 `.env` はGitにコミットしないでください。

| ファイル | 設定 |
| --- | --- |
| `.env` | `MYSQL_PASSWORD` と `MYSQL_ROOT_PASSWORD` に別々の値 |
| `backend/laravel/.env` | `DB_PASSWORD` に上記の `MYSQL_PASSWORD` と同じ値 |
| `backend/fastapi/.env` | `DB_PASSWORD` に読み取り専用ユーザーの別の値 |

~~~bash
docker compose build
docker compose up -d mysql
docker compose run --rm laravel composer install
docker compose run --rm laravel php artisan key:generate
docker compose ps
~~~

MySQL が healthy になったらテーブルを作成します。

~~~bash
docker compose run --rm laravel php artisan migrate
docker compose exec mysql mysql -u root -p
~~~

初回起動時の `MYSQL_ROOT_PASSWORD` を入力します。次の `REPLACE_READER_PASSWORD` を FastAPI 用に設定した値に置き換え、MySQL で実行してください。ランキングに必要な列だけ読み取れるようにします。

~~~sql
CREATE USER 'block_breaker_reader'@'%' IDENTIFIED BY 'REPLACE_READER_PASSWORD';
GRANT SELECT (id, name) ON block_breaker.users TO 'block_breaker_reader'@'%';
GRANT SELECT (user_id, score) ON block_breaker.scores TO 'block_breaker_reader'@'%';
exit
~~~

~~~bash
docker compose up -d
docker compose ps
~~~

起動後、同じPCで [ホーム](http://localhost:8000/) を開きます。初回は [ランキング](http://localhost:8000/ranking) にデータがない旨が表示されます。

次回以降は `docker compose up -d` で起動し、`docker compose down` でコンテナを停止・削除します。DBのデータは名前付きボリュームに残ります。

## デモアカウント

ローカルでランキングやスコア保存を試す場合は、次のコマンドで一般ユーザー12人とプレイ結果14件を追加します。

~~~bash
docker compose exec laravel php artisan db:seed --class=DemoSeeder
~~~

| メールアドレス | 初期パスワード | 初期最高点 |
| --- | --- | ---: |
| `demo1@example.com` | `demo1234` | 320点 |
| `demo2@example.com` | `demo1234` | 200点 |

再実行してもパスワードや追加のプレイ履歴は保持されます。デモ用の識別子が既存データと衝突した場合や、デモデータの一部が欠けている場合は処理を中止します。

### 動作確認

1. 新規DBへのデモ投入直後、ログインしてプレイする前に[ランキング](http://localhost:8000/ranking) に10人が表示され、350点の2人が同率3位になることを確認します。既存のスコアがある場合は順位が変わります。
2. デモアカウントで [ログイン](http://localhost:8000/login) し、[ゲーム](http://localhost:8000/game) の終了時に保存成功のメッセージを確認します。
3. ログアウト後もプレイできることを確認します。ゲストのスコアは保存されません。

FastAPIの起動は [health](http://localhost:8001/health)、DBからのランキング取得は [rankings](http://localhost:8001/rankings) で確認できます。

## テスト結果

2026年12月16日、総合確認15項目とスコア保存APIの17ケースがすべて期待どおりの結果になりました。

[確認環境・テスト結果の詳細](docs/test-cases.md)
