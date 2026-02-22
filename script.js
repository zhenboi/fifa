const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let players1 = [];
let players2 = [];
let ball;
let keys = {};
let timer = 60;
let gameRunning = false;
let aiEnabled = false;

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

function startGame() {
  document.getElementById("menu").style.display = "none";

  const t1Name = document.getElementById("team1Name").value;
  const t2Name = document.getElementById("team2Name").value;
  const t1Color = document.getElementById("team1Color").value;
  const t2Color = document.getElementById("team2Color").value;
  aiEnabled = document.getElementById("aiToggle").checked;

  players1 = createTeam(200, t1Color, t1Name);
  players2 = createTeam(800, t2Color, t2Name);

  ball = { x: 500, y: 300, dx: 4, dy: 3, radius: 8 };
  timer = 60;
  gameRunning = true;
  setInterval(() => { if(gameRunning) timer--; }, 1000);
  requestAnimationFrame(update);
}

function createTeam(x, color, name) {
  return [
    { x: x, y: 200, color: color, score: 0, name: name },
    { x: x, y: 350, color: color, score: 0, name: name }
  ];
}

function drawPlayer(p) {
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 18, 0, Math.PI*2);
  ctx.fill();
}

function drawBall() {
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI*2);
  ctx.fill();
}

function movePlayers() {
  if(keys["w"]) players1[0].y -= 5;
  if(keys["s"]) players1[0].y += 5;
  if(keys["a"]) players1[0].x -= 5;
  if(keys["d"]) players1[0].x += 5;

  if(!aiEnabled) {
    if(keys["ArrowUp"]) players2[0].y -= 5;
    if(keys["ArrowDown"]) players2[0].y += 5;
    if(keys["ArrowLeft"]) players2[0].x -= 5;
    if(keys["ArrowRight"]) players2[0].x += 5;
  } else {
    // simple AI follows ball
    let ai = players2[0];
    if(ball.y > ai.y) ai.y += 3;
    if(ball.y < ai.y) ai.y -= 3;
  }
}

function moveBall() {
  ball.x += ball.dx;
  ball.y += ball.dy;

  if(ball.y < 0 || ball.y > canvas.height) ball.dy *= -1;

  checkCollision(players1[0]);
  checkCollision(players2[0]);

  if(ball.x < 0) {
    players2[0].score++;
    goal();
  }
  if(ball.x > canvas.width) {
    players1[0].score++;
    goal();
  }
}

function checkCollision(player) {
  const dx = ball.x - player.x;
  const dy = ball.y - player.y;
  const dist = Math.sqrt(dx*dx + dy*dy);

  if(dist < ball.radius + 18) {
    document.getElementById("kickSound").play();
    ball.dx *= -1.1;
    ball.dy *= 1.05;
  }
}

function goal() {
  document.getElementById("goalSound").play();
  ball.x = 500;
  ball.y = 300;
  ball.dx = (Math.random() > 0.5 ? 4 : -4);
  ball.dy = 3;
}

function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText(players1[0].name + ": " + players1[0].score, 200, 30);
  ctx.fillText(players2[0].name + ": " + players2[0].score, 700, 30);
  ctx.fillText("Time: " + timer, 470, 30);
}

function update() {
  if(!gameRunning) return;

  ctx.clearRect(0,0,canvas.width,canvas.height);

  movePlayers();
  moveBall();

  players1.forEach(drawPlayer);
  players2.forEach(drawPlayer);
  drawBall();
  drawScore();

  if(timer <= 0) {
    endGame();
  } else {
    requestAnimationFrame(update);
  }
}

function endGame() {
  gameRunning = false;
  let result = "Draw!";
  if(players1[0].score > players2[0].score) result = players1[0].name + " Wins!";
  if(players2[0].score > players1[0].score) result = players2[0].name + " Wins!";

  document.getElementById("resultText").innerText = result;
  document.getElementById("endScreen").style.display = "block";
}

function restartGame() {
  location.reload();
}