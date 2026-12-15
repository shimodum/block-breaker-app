const canvas = document.getElementById("gameCanvas"); // Canvas要素を取得して、canvas という変数に代入している。= Canvas要素を取得して、HTMLの<canvas>要素を操作するための準備をしている。

const startButton = document.getElementById("startButton"); // STARTボタンの要素を取得して、startButton という変数に代入している。= STARTボタンが押されたかどうかを管理するための準備をしている。

const ctx = canvas.getContext("2d"); // 2d =2次元（2-dimensional）, 取得した上記Canvasから、2D描画用のコンテキストを取得している。= 2D描画機能を取得 = これにより、canvas上に図形を描画できるようになる。

const scoreElement = document.getElementById("score");
// スコア保存に必要な情報を取得
const gameContainer = document.getElementById("gameContainer");
const isAuthenticated = gameContainer.dataset.authenticated === "true";
const scoreUrl = gameContainer.dataset.scoreUrl;
const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
const scoreSaveStatus = document.getElementById("scoreSaveStatus");
const gameEndActions = document.getElementById("gameEndActions");
const restartButton = document.getElementById("restartButton");

// ブロックの設定
const brickRowCount = 5;
const brickColumnCount = 8;
const brickWidth = 45;
const brickHeight = 14;
const brickPaddingX = 7;
const brickPaddingY = 7;
const brickOffsetX = 35;
const brickOffsetY = 45;

const brickColors = ["#fb7185", "#f97316","#fbbf24", "#34d399", "#60a5fa", ];

const bricks = [];

// ボールの位置
let ballX = 240; // ボールの位置と移動速度は時間とともに変化するので、constではなくletを使っている。
let ballY = 235;

// ボールの移動速度
let ballDX = 2;
let ballDY = -2;

const ballRadius = 7;

// パドルの設定
const paddleWidth = 80;
const paddleHeight = 10;
let paddleX = 200; // letを使用しているのは、パドルの位置（x座標）がゲーム中に移動（更新）するため
const paddleY = 290;
const paddleSpeed = 5;

// キーの押下状態
let rightPressed = false;
let leftPressed = false;

// スコアの設定
let score = 0; // ブロックを壊すたびに値が変わるため、letを使用している
const pointsPerBrick = 10; // 今回はブロック1個当たり10点固定なので const を使用

// ライフの設定
let lives = 3; // 残りライフはミスするたびに変化するため、let を使用
const livesElement = document.getElementById("lives"); // livesElement はHTML要素への参照を再代入しないため、const を使用

// ゲームの状態
let isGameOver = false; // ゲームオーバーかどうかの状態を管理するためのフラグ
let isGameClear = false; // ゲームクリアかどうかの状態を管理するためのフラグ
let isPaused = false; // ゲームが一時停止中かどうかの状態を管理するためのフラグ
let isStarted = false; // まだSTARTボタンが押されていない
let isDrawing = false; // 描画中かどうかの状態を管理するためのフラグ

// スコア保存の状態
let playId = null;
let isScoreSubmitted = false;

// スコア保存メッセージと表示色を設定する
function setScoreSaveStatus(message, type = "") {
    scoreSaveStatus.classList.remove("is-success", "is-error");

    if (type === "success") {
        scoreSaveStatus.classList.add("is-success");
    } else if (type === "error") {
        scoreSaveStatus.classList.add("is-error");
    }

    scoreSaveStatus.textContent = message;
}

// 新しいゲームプレイのスコア保存状態を初期化
function initializeScoreState() {
    playId = crypto.randomUUID();
    isScoreSubmitted = false;
    setScoreSaveStatus("");
    gameEndActions.hidden = true; // ゲーム開始時はゲーム終了アクションを非表示にする
}

// スコアを保存する
async function saveScore(result) {
    // ゲストの場合はスコアを送信しない
    if (!isAuthenticated) {
        setScoreSaveStatus("ログインするとスコアを保存できます。");
        return;
    }

    // 重複送信やUUID未生成の場合は処理を終了
    if (isScoreSubmitted || playId === null) {
        return;
    }

    // 送信データを準備
    const payload = {
        play_id: playId,
        score: score,
        result: result
    };

    // 重複送信を防止
    isScoreSubmitted = true;

    // 保存状況を表示
    setScoreSaveStatus("スコアを保存しています...");

    try {
        // Laravelへスコアを送信
        const response = await fetch(scoreUrl, {
            method: "POST",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": csrfToken
            },
            body: JSON.stringify(payload)
        });

        // HTTPエラーの場合は例外を発生させる
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        // リスタート後は古いゲームの保存結果を表示しないようにする
        if (payload.play_id !== playId) {
            return;
        }

        // 保存成功
        setScoreSaveStatus("スコアを保存しました。", "success");

    } catch (error) {
        console.error(error);

        // リスタート後は古いゲームの保存結果を表示しないようにする
        if (payload.play_id !== playId) {
            return;
        }

        // 保存失敗
        setScoreSaveStatus("スコアの保存に失敗しました。", "error");
    }
}

// スコア保存処理の完了後にゲーム終了時のボタンを表示する
async function handleGameEnd(result) {
    const currentPlayId = playId;

    await saveScore(result);

    // 保存処理中にリスタートされた場合は表示しない
    if (currentPlayId !== playId) {
        return;
    }

    gameEndActions.hidden = false;
}

// 音声を管理するためのオブジェクト
const audioContext = new AudioContext();

// BGMの繰り返し再生を管理する
let bgmTimer = null;

// BGMの現在の周回の基準開始時刻
let bgmStartTime = 0;

// BGMの一時停止時の再生位置
let bgmPlaybackPosition = 0;

// BGM用のOscillatorを管理する配列
const bgmOscillators = [];

// 音名と周波数の対応表
const noteFrequencies = {
    C4: 262,
    D4: 294,
    E4: 330,
    F4: 349,
    G4: 392,
    "G#4": 415,
    A4: 440,
    B4: 494,
    C5: 523,
    D5: 587,
    "D#5": 622,
    E5: 659,
};

// BGMの基本となる時間（秒）
const bgmBaseInterval = 0.18;
const bgmBaseDuration = 0.15;

// エリーゼのために（冒頭部分）
// [音名, 音の長さの倍率]
const bgmPhraseA = [
    // ミ・レ♯・ミ・レ♯・ミ・シ・レ・ド・ラ
    ["E5", 1],
    ["D#5", 1],
    ["E5", 1],
    ["D#5", 1],
    ["E5", 1],
    ["B4", 1],
    ["D5", 1],
    ["C5", 1],
    ["A4", 3],

    // ド・ミ・ラ・シ
    ["C4", 1],
    ["E4", 1],
    ["A4", 1],
    ["B4", 3],

    // ミ・ソ♯・シ・ド
    ["E4", 1],
    ["G#4", 1],
    ["B4", 1],
    ["C5", 3],
];

// エリーゼのために（冒頭に続く部分）
const bgmPhraseB = [
    // ミ・ミ・レ♯・ミ・レ♯・ミ・シ・レ・ド・ラ
    ["E4", 1],
    ["E5", 1],
    ["D#5", 1],
    ["E5", 1],
    ["D#5", 1],
    ["E5", 1],
    ["B4", 1],
    ["D5", 1],
    ["C5", 1],
    ["A4", 3],

    // ド・ミ・ラ・シ
    ["C4", 1],
    ["E4", 1],
    ["A4", 1],
    ["B4", 3],

    // ミ・ド・シ・ラ
    ["E4", 1],
    ["C5", 1],
    ["B4", 1],
    ["A4", 4],
];

// エリーゼのために（中間部分）
const bgmPhraseC = [
    // ド・レ・ミ
    ["C5", 1],
    ["D5", 1],
    ["E5", 3],

    // ソ・シ・ド・レ
    ["G4", 1],
    ["B4", 1],
    ["C5", 1],
    ["D5", 3],

    // ファ・ラ・シ・ド
    ["F4", 1],
    ["A4", 1],
    ["B4", 1],
    ["C5", 3],

    // ミ・ソ・ラ・シ
    ["E4", 1],
    ["G4", 1],
    ["A4", 1],
    ["B4", 3],

    // 冒頭のメロディへ戻る部分
    ["E4", 1],
    ["E5", 1],
    ["E4", 1],
    ["E5", 1],
    ["E4", 1],
    ["E5", 1],
    ["E4", 1],
    ["E5", 1],
    ["D#5", 1],
];

// 各フレーズを組み合わせてBGM全体を構成する
const bgmMelody = [
    ...bgmPhraseA,
    ...bgmPhraseB,

    ...bgmPhraseA,
    ...bgmPhraseB,

    ...bgmPhraseC,

    ...bgmPhraseA,
    ...bgmPhraseB,
];

// パドルを描画する
function drawPaddle() {
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);
}

// ボールを描画する
function drawBall() {
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.closePath();
}

// ブロックの情報を配列に登録する
function createBricks() {
    for (let row = 0; row < brickRowCount; row++) {
        for (let col = 0; col < brickColumnCount; col++) {
            const x = brickOffsetX + col * (brickWidth + brickPaddingX);
            const y = brickOffsetY + row * (brickHeight + brickPaddingY);

            bricks.push({
                x: x,
                y: y,
                color: brickColors[row],
                status: 1
            });
        }
    }
}

// ブロックを描画する
function drawBricks() {
    for (const brick of bricks) {
        if (brick.status === 1) {
            ctx.fillStyle = brick.color;
            ctx.fillRect(brick.x, brick.y, brickWidth, brickHeight);
        }
    }
}

// スコアを加算して画面に反映する
function addScore() {
    score += pointsPerBrick;
    scoreElement.textContent = score;
}

// ブロック破壊時の効果音を再生する
function playBrickSound() {
    // 音を生成する
    const oscillator = audioContext.createOscillator();

    // 音量を調整する
    const gainNode = audioContext.createGain();

    // 音の種類と高さを設定する
    oscillator.type = "square";
    oscillator.frequency.value = 600;

    // 音量を設定する
    gainNode.gain.value = 0.08;

    // 音の接続
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // 音を再生する
    oscillator.start();

    // 0.1秒後に音を停止する
    oscillator.stop(audioContext.currentTime + 0.1);
}

// パドル衝突時の効果音を再生する
function playPaddleSound() {
    // 音を生成する
    const oscillator = audioContext.createOscillator();

    // 音量を調整する
    const gainNode = audioContext.createGain();

    // 音の種類と高さを設定する
    oscillator.type = "square";
    oscillator.frequency.value = 300;

    // 音量を設定する
    gainNode.gain.value = 0.05;

    // 音の接続
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // 音を再生する
    oscillator.start();

    // 0.08秒後に音を停止する
    oscillator.stop(audioContext.currentTime + 0.08);
}

// ゲームオーバー時の効果音を再生する
function playGameOverSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.value = 200;

    gainNode.gain.value = 0.08;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5);
}


// ゲームクリア時の効果音を再生する
function playGameClearSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.value = 800;

    gainNode.gain.value = 0.08;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5);
}

// BGM用の音を1つ鳴らす
function playBgmNote(frequency, duration, startTime) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.value = frequency;

    gainNode.gain.value = 0.03;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // BGM用のOscillatorを配列に追加
    bgmOscillators.push(oscillator);

    // 再生終了後に配列から削除する
    oscillator.onended = function () {
        const index = bgmOscillators.indexOf(oscillator);

        if (index !== -1) {
            bgmOscillators.splice(index, 1);
        }

        oscillator.disconnect();
        gainNode.disconnect();
    };

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

// 指定した再生位置からBGMのメロディを再生する
function playBgmMelody(position = 0) {
    const currentTime = audioContext.currentTime;
    let noteStartTime = 0;

    for (const [noteName, length] of bgmMelody) {
        const frequency = noteFrequencies[noteName];
        const duration = bgmBaseDuration * length;
        const noteEndTime = noteStartTime + duration;

        // 再生位置より後に終了する音だけを再生する
        if (noteEndTime > position) {
            const offset = Math.max(0, position - noteStartTime);
            const startTime = currentTime + Math.max(0, noteStartTime - position);

            playBgmNote(frequency, duration - offset, startTime);
        }

        noteStartTime += bgmBaseInterval * length;
    }
}

// BGMの1周分の長さを秒単位で計算する
function getBgmDuration() {
    let totalDuration = 0;

    for (const [, length] of bgmMelody) {
        totalDuration += bgmBaseInterval * length;
    }

    return totalDuration;
}

// BGMを指定位置から再生する
function startBgm() {
    if (bgmTimer !== null) {
        return;
    }

    const bgmDuration = getBgmDuration();

    // 現在の周回の基準開始時刻を設定
    bgmStartTime = audioContext.currentTime - bgmPlaybackPosition;

    // 記録された再生位置からメロディを再生
    playBgmMelody(bgmPlaybackPosition);

    // 現在の周回の残り時間を計算
    const remainingTime = bgmDuration - bgmPlaybackPosition;

    // 曲が終了したら冒頭から再生する
    bgmTimer = setTimeout(function () {
        bgmTimer = null;
        bgmPlaybackPosition = 0;
        startBgm();
    }, remainingTime * 1000);
}

// BGMのタイマーと再生中・再生予約中の音を解除する
function clearBgmPlayback() {
    if (bgmTimer !== null) {
        clearTimeout(bgmTimer);
        bgmTimer = null;
    }

    for (const oscillator of bgmOscillators) {
        oscillator.stop();
    }

    bgmOscillators.length = 0;
}

// BGMの再生位置を記録して一時停止する
function pauseBgm() {
    if (bgmTimer === null) {
        return;
    }

    const elapsedTime = audioContext.currentTime - bgmStartTime;

    // 現在の曲の長さで割った余りを求めることで、曲の中での再生位置を取得する
    bgmPlaybackPosition = elapsedTime % getBgmDuration();

    clearBgmPlayback();
}

// BGMを停止して再生位置を初期化する
function stopBgm() {
    clearBgmPlayback();

    bgmStartTime = 0;
    bgmPlaybackPosition = 0;
}

// 音声出力を事前に準備する
function prepareAudio() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    // 無音にする
    gainNode.gain.value = 0;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
}


// ボールとブロックの衝突判定
function checkBallBrickCollision() {
    for (const brick of bricks) {
        if (brick.status === 0) {
            continue; // 衝突済みのブロックは無視する
        }

        const nextX = ballX + ballDX;
        const nextY = ballY + ballDY;

        const hitsBrick =
            nextX + ballRadius > brick.x &&
            nextX - ballRadius < brick.x + brickWidth &&
            nextY + ballRadius > brick.y &&
            nextY - ballRadius < brick.y + brickHeight;


            if (hitsBrick) {
                const overlapX = Math.min(
                    nextX + ballRadius - brick.x,
                    brick.x + brickWidth - (nextX - ballRadius)
                );

                const overlapY = Math.min(
                    nextY + ballRadius - brick.y,
                    brick.y + brickHeight - (nextY - ballRadius)
                );

                if (overlapX < overlapY) {
                    ballDX = -ballDX;
                } else {
                    ballDY = -ballDY;
                }

                brick.status = 0;
                addScore();
                playBrickSound();

                break;
            }
    }
}


// STARTボタンをクリックしたとき
startButton.addEventListener("click", async function () {
    if (isStarted) {
        return; // すでにゲームが開始されている場合は何もしない
    }

    // 音声機能が停止中なら、再開完了を待つ
    if (audioContext.state === "suspended") {
        await audioContext.resume(); // 一時停止している音声処理を再開するメソッド
    }

    //ボールの発射方向をランダムに決める
    setRandomBallDirection();

    // スコア保存の状態を初期化
    initializeScoreState();

     // ゲーム開始
    isStarted = true;
    startButton.hidden = true;

    startBgm();
});

// RESTARTボタンをクリックしたとき
restartButton.addEventListener("click", restartGame);

// キーを押したとき
document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
        rightPressed = true;
        event.preventDefault(); // デフォルトのスクロール動作を防ぐ
    } else if (event.key === "ArrowLeft") {
        leftPressed = true;
        event.preventDefault();
    } else if (event.key.toLowerCase() === "r" && isStarted) {
        restartGame();
    } else if (event.code === "Space" && !event.repeat) {
        event.preventDefault(); // デフォルトのスクロール動作を防ぐ

        if (isStarted && !isGameOver && !isGameClear) {
            isPaused = !isPaused;
            if (isPaused) {
                pauseBgm(); // 再生位置を保持して一時停止
            } else {
                startBgm(); // 続きからBGMを再生
            }
        }
    }
});

// キーを離したとき
document.addEventListener("keyup", function (event) {
    if (event.key === "ArrowRight") {
        rightPressed = false;
        event.preventDefault();
    } else if (event.key === "ArrowLeft") {
        leftPressed = false;
        event.preventDefault();
    }
});

// マウスでパドルを操作する
canvas.addEventListener("mousemove", function (event) {
    // 一時停止中やゲーム終了後は操作を受け付けない
    if (!isStarted || isPaused || isGameOver || isGameClear) {
        return;
    }
    const rect = canvas.getBoundingClientRect();

    // マウスのX座標をCanvas内部の座標に変換
    const mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);

    // マウスの位置に合わせてパドルを移動
    paddleX = mouseX - paddleWidth / 2;

    // パドルがCanvasの範囲外に出ないようにする
    paddleX = Math.max(0, Math.min(paddleX, canvas.width - paddleWidth));
});

// パドルの位置を更新する
function movePaddle() {
    if (rightPressed && paddleX + paddleWidth < canvas.width) { // 「右キーが押されている」かつ「パドルの右端がCanvasの右端より左にある」場合
        paddleX += paddleSpeed; // パドルを右へ5px移動
    }
    if (leftPressed && paddleX > 0) {
        paddleX -= paddleSpeed;
    }

    // Canvasの範囲内に収める
    paddleX = Math.max(0, Math.min(paddleX, canvas.width - paddleWidth));
}

// ボールとパドルの衝突判定
function checkBallPaddleCollision() {
    // ボールが上方向に移動している場合は判定しない
    if (ballDY <= 0) {
        return; // 上方向に移動している場合は衝突判定を行わずに関数を終了する
    }

    const nextBallBottom = ballY + ballDY + ballRadius;

    // ボールがパドルの上端を通過するか
    const hitsPaddleTop =
        ballY + ballRadius <= paddleY &&
        nextBallBottom >= paddleY;
    
    // ボールがパドルの横幅と重なっているか
    const hitsPaddleX =
        ballX + ballRadius >= paddleX &&
        ballX - ballRadius <= paddleX + paddleWidth;
    
    if (hitsPaddleTop && hitsPaddleX) {
        // パドルの中心位置を求める
        const paddleCenter = paddleX + paddleWidth / 2;

        // パドルの中心からボールまでの相対位置を求める
        const hitPosition = (ballX - paddleCenter) / (paddleWidth / 2); 

        // 相対位置を-1から1の範囲に収める
        const normalizedHit = Math.max(-1, Math.min(1, hitPosition));

        // 最大反射角度を設定する
        const maxBounceAngle = Math.PI / 3; // 60度

        // 当たり位置に応じた反射角度を求める
        const bounceAngle = normalizedHit * maxBounceAngle;

        // 現在のボールの速さを求める
        const ballSpeed = Math.hypot(ballDX, ballDY);

        // 反射角度に応じて移動方向を変更する
        ballDX = ballSpeed * Math.sin(bounceAngle);
        ballDY = -ballSpeed * Math.cos(bounceAngle);

        playPaddleSound(); // パドル衝突時に効果音を再生する
    }
}

// ライフ表示を更新する
function updateLives() {
    livesElement.textContent = "♥".repeat(lives);
}

// ボールのランダムな発射方向を決める
function setRandomBallDirection() {
    ballDX = Math.random() < 0.5 ? -2 : 2;
    ballDY = -2;
}

// ボールとパドルを初期位置に戻す
function resetBallAndPaddle() {
    ballX = 240;
    ballY = 235;

    setRandomBallDirection();

    paddleX = 200;
}

// ゲームを最初からやり直す
function resetGame() {
    // スコア保存の状態を初期化
    initializeScoreState();

    // スコアをリセット
    score = 0;
    scoreElement.textContent = score;

    // ライフをリセット
    lives = 3;
    updateLives();

    // ゲームの終了状態をリセット
    isGameOver = false;
    isGameClear = false;
    isPaused = false;

    // ボールとパドルを初期位置に戻す
    resetBallAndPaddle();

    // ブロックを作り直す
    bricks.length = 0; // 配列の要素をすべて削除して、空の配列にする処理
    createBricks();

    // 描画ループが停止している場合だけ再開する
    if (!isDrawing) {
        draw();
    }
}

// ゲームをリスタートする
function restartGame() {
    resetGame();
    stopBgm();
    startBgm();
}

// ボールが画面下へ押したか判定する
function checkBallMiss() {
    if (ballY - ballRadius > canvas.height) { // ボールが画面下に出た場合（ボールの上端の位置がCanvasの高さを超えた場合に判定する）
        lives--;

        updateLives();

        if (lives === 0) {
            isGameOver = true;
            stopBgm();
            playGameOverSound();
            handleGameEnd("game_over");
        } else {
            resetBallAndPaddle();
        }
    }
}

// ゲームオーバー画面を描画する
function drawGameOver() {
    ctx.fillStyle = "#fb7185";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 + 35);

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px Arial";
    ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 65);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px Arial";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 95);
}

// ゲームクリア画面を描画する
function drawGameClear() {
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME CLEAR!", canvas.width / 2, canvas.height / 2 + 35);

    ctx.fillStyle = "#ffffff";
    ctx.font = "16px Arial";
    ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 65);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px Arial";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 95);
}

// ゲーム開始前のメッセージを描画する
function drawReady() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("READY", canvas.width / 2, canvas.height / 2 + 35);
}


// 一時停止中のメッセージを描画する
function drawPaused() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
}


// すべてのブロックが破壊されたか判定する
function checkGameClear() {
    const allBroken = bricks.every(function (brick) {
        return brick.status === 0;
    });

    if (allBroken && !isGameClear) {
        isGameClear = true;
        playGameClearSound();
        stopBgm();
        handleGameEnd("game_clear");
    }
}

// すべての図形を描画する
function draw() {
    isDrawing = true; // 描画中であることを示すフラグを立てる

    ctx.clearRect(0, 0, canvas.width, canvas.height); // 画面をクリアしてから再描画することで、前のフレームの描画が残らないようにしている

    // ゲーム開始前の場合
    if (!isStarted) {
        drawPaddle();
        drawBall();
        drawBricks();
        drawReady();

        requestAnimationFrame(draw);
        return;
    }

    // 一時停止中の場合
    if (isPaused) {
        drawPaddle();
        drawBall();
        drawBricks();
        drawPaused();

        requestAnimationFrame(draw);
        return;
    }

    movePaddle();

    drawPaddle();
    drawBall();
    drawBricks();

    // 次のボールの位置を計算（現在の位置に移動量を足して、次にボールが移動する予定の座標を計算）
    const nextX = ballX + ballDX;
    const nextY = ballY + ballDY;

    // 左右の壁との当たり判定（ボールの右端が右の壁を越える、またはボールの左端が左の壁を越える場合）
    if (nextX + ballRadius > canvas.width || nextX - ballRadius < 0) {
        ballDX = -ballDX; // ボールの進行方向を反転させる
    }

    // 上の壁との当たり判定
    if (nextY - ballRadius < 0) {
        ballDY = -ballDY;
    }

    // ボールとパドルの衝突判定
    checkBallPaddleCollision();

    // ブロックとの衝突判定
    checkBallBrickCollision();
    ballX += ballDX;
    ballY += ballDY;

    // ボールが落下したか確認
    checkBallMiss();

    // ゲームオーバーになった場合
    if (isGameOver) {
        drawGameOver();
        isDrawing = false; // 描画が終了したことを示すフラグを下ろす
        return; // ゲームオーバー時はこれ以上描画を続けない
    }

    // ゲームクリアになった場合
    checkGameClear();
    if (isGameClear) {
        // 最後のブロックを消すために再描画する
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawPaddle();
        drawBall();
        drawBricks();

        drawGameClear();
        isDrawing = false; // 描画が終了したことを示すフラグを下ろす
        return; // ゲームクリア時はこれ以上描画を続けない
    }

    requestAnimationFrame(draw); // Canvas全体を一度消去している → 次のフレームで再度draw関数を呼び出すことで、アニメーションを実現している。= これにより、毎フレームごとにボールの位置が更新され、滑らかなアニメーションが可能になる
}

createBricks(); // ゲーム開始前にブロックを生成する
draw(); // ゲームを開始するために最初のフレームを描画