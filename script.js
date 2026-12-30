const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const startBtn = document.getElementById("start-btn");

const rowCount = 4;
const colCount = 6;
const brickPadding = 8;
const brickOffsetTop = 36;
const brickOffsetLeft = 18;
const brickWidth = (canvas.width - brickOffsetLeft * 2 - brickPadding * (colCount - 1)) / colCount;
const brickHeight = 18;
const rowColors = ["#f43f5e", "#f59e0b", "#22c55e", "#38bdf8"];

let bricks = [];
let score = 0;
let lives = 3;
let animationId = null;
let isRunning = false;

let paddleWidth = 80;
let paddleHeight = 12;
let paddleX = (canvas.width - paddleWidth) / 2;

let ballRadius = 7;
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 3;
let dy = -3;

let rightPressed = false;
let leftPressed = false;

function initBricks() {
  bricks = [];
  for (let c = 0; c < colCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < rowCount; r++) {
      bricks[c][r] = { x: 0, y: 0, status: 1 };
    }
  }
}

function resetBallAndPaddle() {
  x = canvas.width / 2;
  y = canvas.height - 30;
  dx = 3 * (Math.random() > 0.5 ? 1 : -1);
  dy = -3;
  paddleX = (canvas.width - paddleWidth) / 2;
}

function startGame() {
  cancelAnimationFrame(animationId);
  score = 0;
  lives = 3;
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  initBricks();
  resetBallAndPaddle();
  isRunning = true;
  startBtn.textContent = "Restart Game";
  draw();
}

function drawMessage(text) {
  ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 24px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function collisionDetection() {
  for (let c = 0; c < colCount; c++) {
    for (let r = 0; r < rowCount; r++) {
      const b = bricks[c][r];
      if (b.status === 1) {
        if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight) {
          dy = -dy;
          b.status = 0;
          score++;
          scoreEl.textContent = score;

          if (score === rowCount * colCount) {
            isRunning = false;
            drawMessage("You Cleared All Bricks!");
          }
        }
      }
    }
  }
}

function draw() {
  if (!isRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw bricks
  for (let c = 0; c < colCount; c++) {
    for (let r = 0; r < rowCount; r++) {
      if (bricks[c][r].status === 1) {
        const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
        const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
        bricks[c][r].x = brickX;
        bricks[c][r].y = brickY;

        ctx.fillStyle = rowColors[r];
        ctx.beginPath();
        ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4);
        ctx.fill();
      }
    }
  }

  // Draw ball
  ctx.beginPath();
  ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();

  // Draw paddle
  ctx.beginPath();
  ctx.roundRect(paddleX, canvas.height - paddleHeight - 8, paddleWidth, paddleHeight, 6);
  ctx.fillStyle = "#38bdf8";
  ctx.fill();

  collisionDetection();
  if (!isRunning) return;

  // Wall bounce
  if (x + dx > canvas.width - ballRadius || x + dx < ballRadius) {
    dx = -dx;
  }
  if (y + dy < ballRadius) {
    dy = -dy;
  } else if (y + dy > canvas.height - ballRadius - 8) {
    if (x > paddleX && x < paddleX + paddleWidth) {
      const hitPoint = (x - (paddleX + paddleWidth / 2)) / (paddleWidth / 2);
      dx = hitPoint * 4;
      dy = -Math.abs(dy);
    } else {
      lives--;
      livesEl.textContent = lives;
      if (lives <= 0) {
        isRunning = false;
        drawMessage("Game Over!");
        return;
      } else {
        resetBallAndPaddle();
      }
    }
  }

  if (rightPressed && paddleX < canvas.width - paddleWidth) {
    paddleX += 6;
  } else if (leftPressed && paddleX > 0) {
    paddleX -= 6;
  }

  x += dx;
  y += dy;
  animationId = requestAnimationFrame(draw);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") rightPressed = true;
  if (e.key === "ArrowLeft") leftPressed = true;
});

document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowRight") rightPressed = false;
  if (e.key === "ArrowLeft") leftPressed = false;
});

function movePaddle(clientX) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const relativeX = (clientX - rect.left) * scaleX;
  paddleX = Math.max(0, Math.min(canvas.width - paddleWidth, relativeX - paddleWidth / 2));
}

canvas.addEventListener("mousemove", (e) => movePaddle(e.clientX));
canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  movePaddle(e.touches[0].clientX);
}, { passive: false });

startBtn.addEventListener("click", startGame);

// Initial preview frame
initBricks();
drawMessage("Press Start to Play");
