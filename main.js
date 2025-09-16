const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const healthEl = document.getElementById("health");
const scrapEl = document.getElementById("scrap");
const waveEl = document.getElementById("wave");

let health = 100;
let scrap = 0;
let wave = 1;

const player = {
  x: canvas.width / 2,
  y: canvas.height - 50,
  width: 30,
  height: 40,
  speed: 4,
  attacking: false,
  attackCooldown: 0
};

class Enemy {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 25;
    this.height = 35;
    this.speed = 1 + 0.2 * wave;
    this.hp = 30 + 5 * wave;
  }

  draw() {
    ctx.fillStyle = "#aa3333";
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  update() {
    // Move toward player
    this.x += Math.sign(player.x - this.x) * this.speed;
    if (Math.abs(this.x - player.x) < 20) {
      health -= 0.05;
    }
    this.draw();
  }
}

let enemies = [];
function spawnWave() {
  enemies = [];
  for (let i = 0; i < 3 + wave; i++) {
    enemies.push(new Enemy(Math.random() * canvas.width, 50 + Math.random() * 200));
  }
}

const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Attack mechanic
function attack() {
  if (player.attackCooldown <= 0) {
    player.attacking = true;
    player.attackCooldown = 40; // cooldown frames
    setTimeout(() => { player.attacking = false; }, 200);
  }
}

document.addEventListener("keydown", e => {
  if (e.code === "Space") attack();
});

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Movement
  if (keys["a"] || keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["d"] || keys["ArrowRight"]) player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));

  // Draw player
  ctx.fillStyle = "#c96";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Attack visual
  if (player.attacking) {
    ctx.fillStyle = "#ffcc66";
    ctx.fillRect(player.x + player.width, player.y + 10, 30, 10);
  }

  // Update enemies
  enemies.forEach((enemy, index) => {
    enemy.update();

    // Check attack hit
    if (player.attacking &&
        enemy.x < player.x + player.width + 30 &&
        enemy.x + enemy.width > player.x &&
        enemy.y < player.y + player.height &&
        enemy.y + enemy.height > player.y) {
      enemy.hp -= 10;
      if (enemy.hp <= 0) {
        enemies.splice(index, 1);
        scrap += 5;
      }
    }
  });

  // Wave progression
  if (enemies.length === 0) {
    wave++;
    spawnWave();
  }

  // Repair if scrap >= 20
  if (scrap >= 20 && health < 100) {
    scrap -= 20;
    health = Math.min(100, health + 20);
  }

  // HUD
  healthEl.textContent = Math.floor(health);
  scrapEl.textContent = scrap;
  waveEl.textContent = wave;

  player.attackCooldown--;
  requestAnimationFrame(gameLoop);
}

// Start game
spawnWave();
gameLoop();
