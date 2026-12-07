/* DRAGON GROW - offline survival simulation and original canvas renderer. */
(() => {
  'use strict';
  const C = window.DGCore;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const mini = document.getElementById('minimap');
  const mctx = mini.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const ui = {
    menu: $('menu'), modes: $('modes'), evolution: $('evolution'), pause: $('pause'), results: $('results'),
    hpFill: $('hpFill'), xpFill: $('xpFill'), energyFill: $('energyFill'), hpText: $('hpText'), xpText: $('xpText'), energyText: $('energyText'),
    formName: $('formName'), levelText: $('levelText'), scoreText: $('scoreText'), killsText: $('killsText'), timeText: $('timeText'),
    bestTop: $('bestTop'), bossbar: $('bossbar'), bossFill: $('bossFill'), toast: $('toast'), hint: $('hint')
  };
  const WORLD = { w: 2800, h: 2100 };
  const SAVE_KEY = 'gamerkie-dragon-grow-local-v1';
  const FOOD = {
    berry: { xp: 12, label: 'BERRY', color: '#ff708d', glow: '#ffb1be', r: 10 },
    meat: { xp: 28, label: 'MEAT', color: '#dc8b66', glow: '#ffd1a6', r: 13 },
    fire: { xp: 18, label: 'FIRE CRYSTAL', color: '#ff8b48', glow: '#ffbd75', r: 11, energy: 24 },
    golden: { xp: 65, label: 'GOLDEN FRUIT', color: '#ffe17e', glow: '#fff5b7', r: 14 },
    orb: { xp: 9, label: 'MAGIC ORB', color: '#8cd6ff', glow: '#d2f1ff', r: 9, energy: 12 }
  };
  const FORMS = {
    baby: { name: 'Baby Dragon', scale: 1, maxHp: 100, speed: 216, body: '#269968', light: '#8affbc', dark: '#0b513d', wing: '#31b982', belly: '#c0a66f', glow: '#6effb4' },
    forest: { name: 'Forest Dragon', scale: 1.18, maxHp: 128, speed: 224, body: '#168454', light: '#8dffba', dark: '#064632', wing: '#30bd83', belly: '#c9a96c', glow: '#69ffa5' },
    fire: { name: 'Fire Dragon', scale: 1.34, maxHp: 154, speed: 232, body: '#b94b2d', light: '#ffbe70', dark: '#5c211a', wing: '#e76d3e', belly: '#f1bf82', glow: '#ff8a48' }
  };
  let dpr = 1, viewW = innerWidth, viewH = innerHeight;
  let save = C.parseSave(localStorageSafeRead());
  let game = { state: 'menu', elapsed: 0, score: 0, kills: 0, spawnClock: 0, shake: 0, toastTimer: 0, pendingEvolution: null, boss: null, bossSpawned: false, bossKilled: false };
  let player, foods = [], enemies = [], hazards = [], trees = [], rocks = [], particles = [], camera = { x: 0, y: 0 };
  let seed = 1;
  const input = { keys: new Set(), moveX: 0, moveY: 0, aimX: 1, aimY: 0, fire: false, dash: false, shield: false, mouseX: 0, mouseY: 0, usingTouch: false };

  function localStorageSafeRead() { try { return localStorage.getItem(SAVE_KEY); } catch (_) { return null; } }
  function saveLocal() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) { showToast('DEVICE STORAGE UNAVAILABLE'); }
  }
  function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function randBetween(a, b) { return a + rand() * (b - a); }
  function resize() {
    viewW = innerWidth; viewH = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.8);
    canvas.width = Math.floor(viewW * dpr); canvas.height = Math.floor(viewH * dpr);
    canvas.style.width = viewW + 'px'; canvas.style.height = viewH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();

  function hideOverlays() { ['menu', 'modes', 'evolution', 'pause', 'results'].forEach(id => ui[id].classList.remove('show')); }
  function showToast(message) { ui.toast.textContent = message; ui.toast.classList.add('show'); game.toastTimer = 1.8; }
  function fmtTime(t) { const s = Math.max(0, Math.floor(t)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function makeFood(x, y, type) { return { x, y, type, r: FOOD[type].r, bob: randBetween(0, Math.PI * 2), life: 0 }; }
  function createWorld() {
    foods = []; enemies = []; hazards = []; trees = []; rocks = []; particles = [];
    for (let i = 0; i < 95; i++) trees.push({ x: randBetween(45, WORLD.w - 45), y: randBetween(45, WORLD.h - 45), size: randBetween(.65, 1.45), kind: rand() > .25 ? 0 : 1, seed: rand() * 8 });
    for (let i = 0; i < 35; i++) rocks.push({ x: randBetween(50, WORLD.w - 50), y: randBetween(50, WORLD.h - 50), size: randBetween(.55, 1.2), hue: rand() });
    for (let i = 0; i < 11; i++) hazards.push({ x: randBetween(170, WORLD.w - 170), y: randBetween(170, WORLD.h - 170), r: randBetween(42, 68), tick: randBetween(0, 1.2), type: rand() > .55 ? 'thorn' : 'bog' });
    for (let i = 0; i < 55; i++) {
      const typeRoll = rand();
      const type = typeRoll < .52 ? 'berry' : typeRoll < .78 ? 'meat' : typeRoll < .94 ? 'fire' : typeRoll < .985 ? 'orb' : 'golden';
      foods.push(makeFood(randBetween(90, WORLD.w - 90), randBetween(90, WORLD.h - 90), type));
    }
    for (let i = 0; i < 16; i++) spawnEnemy(i < 10 ? 'grazer' : (i < 14 ? 'hunter' : 'brute'));
  }
  function spawnEnemy(type) {
    const angle = randBetween(0, Math.PI * 2), dist = randBetween(330, 690);
    const x = C.clamp(player.x + Math.cos(angle) * dist, 70, WORLD.w - 70);
    const y = C.clamp(player.y + Math.sin(angle) * dist, 70, WORLD.h - 70);
    const stats = type === 'grazer' ? { r: 14, hp: 28, speed: 78, damage: 5, color: '#b9a06f', xp: 18 } : type === 'hunter' ? { r: 19, hp: 56, speed: 112, damage: 10, color: '#8e6271', xp: 36 } : { r: 25, hp: 98, speed: 70, damage: 16, color: '#ad7445', xp: 62 };
    enemies.push({ x, y, type, ...stats, maxHp: stats.hp, angle: randBetween(0, Math.PI * 2), wander: randBetween(.6, 2.5), attackCd: randBetween(.2, 1.5), hurt: 0, seed: rand() * 5 });
  }
  function startRun() {
    seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0 || 1;
    player = { x: WORLD.w / 2, y: WORLD.h / 2, r: 19, angle: -Math.PI / 2, vx: 0, vy: 0, hp: 100, maxHp: 100, xp: 0, level: 1, form: 'baby', energy: 70, fireCd: 0, dashCd: 0, shieldCd: 0, shieldTime: 0, dashTime: 0, invuln: 0, damageTick: 0, bob: 0, combo: 0 };
    game = { state: 'run', elapsed: 0, score: 0, kills: 0, spawnClock: 0, shake: 0, toastTimer: 0, pendingEvolution: null, boss: null, bossSpawned: false, bossKilled: false };
    input.moveX = input.moveY = 0; input.fire = input.dash = input.shield = false;
    createWorld(); camera.x = player.x - viewW / 2; camera.y = player.y - viewH / 2;
    hideOverlays(); showToast('FIND FOOD. GROW STRONG.'); updateHud();
  }
  function endRun() {
    game.state = 'dead';
    game.score = Math.floor(player.xp + game.kills * 32 + game.elapsed * 1.25 + (game.bossKilled ? 250 : 0));
    save.bestScore = Math.max(save.bestScore, game.score); save.bestTime = Math.max(save.bestTime, Math.floor(game.elapsed)); save.runs += 1; saveLocal();
    $('resultScore').textContent = game.score.toLocaleString(); $('resultTime').textContent = fmtTime(game.elapsed); $('resultKills').textContent = game.kills;
    $('resultLine').textContent = game.bossKilled ? 'The Forest Guardian fell. Your legend will live on.' : 'Your dragon fought bravely. Every run makes the next one stronger.';
    ui.bestTop.textContent = save.bestScore.toLocaleString();
    ui.results.classList.add('show'); ui.bossbar.classList.remove('show');
  }
  function setPause() {
    if (game.state === 'run') { game.state = 'paused'; ui.pause.classList.add('show'); input.fire = false; }
    else if (game.state === 'paused') resume();
  }
  function resume() { hideOverlays(); if (player && player.hp > 0) game.state = 'run'; }
  function applyEvolution() {
    const form = game.pendingEvolution; if (!form) return;
    player.form = form.id; player.maxHp = FORMS[form.id].maxHp; player.hp = Math.min(player.maxHp, player.hp + 55); player.r = 19 * FORMS[form.id].scale;
    if (!save.unlockedForms.includes(form.id)) save.unlockedForms.push(form.id); saveLocal();
    game.pendingEvolution = null; game.state = 'run'; ui.evolution.classList.remove('show');
    burst(player.x, player.y, FORMS[form.id].glow, 42, 180); game.shake = .5; showToast(form.name.toUpperCase() + ' EVOLVED!');
    if (form.id === 'forest' && !game.bossSpawned) spawnBoss();
  }
  function spawnBoss() {
    const a = randBetween(-Math.PI, Math.PI), d = 520;
    game.boss = { x: C.clamp(player.x + Math.cos(a) * d, 180, WORLD.w - 180), y: C.clamp(player.y + Math.sin(a) * d, 180, WORLD.h - 180), r: 54, hp: 360, maxHp: 360, state: 'stalk', timer: 1.5, targetX: player.x, targetY: player.y, angle: 0, hit: 0 };
    game.bossSpawned = true; ui.bossbar.classList.add('show'); showToast('MOSSFANG HAS AWAKENED!');
  }
  function addXp(amount) {
    const prevLevel = player.level; player.xp += amount; player.level = C.levelFromXp(player.xp);
    if (player.level > prevLevel) {
      showToast('LEVEL UP! LEVEL ' + player.level); burst(player.x, player.y, '#ffe394', 14, 80);
      const form = C.evolutionForLevel(player.level);
      if (form.id !== player.form && (form.id === 'forest' || form.id === 'fire')) {
        game.pendingEvolution = form; game.state = 'evolve';
        $('evoTitle').textContent = form.name.toUpperCase(); $('evoEmoji').textContent = form.id === 'forest' ? '🌿🐉' : '🔥🐉';
        $('evoDesc').textContent = form.id === 'forest' ? 'Your emerald scales bloom with ancient forest energy. Stronger wings, more health and a guardian challenge await.' : 'Flame awakens beneath your scales. Your breath grows hotter and your body becomes tougher.';
        ui.evolution.classList.add('show');
      }
    }
  }
  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) { const a = randBetween(0, Math.PI * 2), s = randBetween(speed * .25, speed); particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: randBetween(.25, .85), max: .85, color, r: randBetween(2, 5) }); }
  }
  function damagePlayer(amount) {
    if (player.invuln > 0 || player.shieldTime > 0) return;
    player.hp = Math.max(0, player.hp - amount); player.invuln = .48; game.shake = .24; burst(player.x, player.y, '#ff8a78', 8, 100);
    if (player.hp <= 0) endRun();
  }
  function nearestEnemy() {
    let best = null, bestD = 650;
    for (const e of enemies) { if (e.hp <= 0) continue; const d = C.distance(player.x, player.y, e.x, e.y); if (d < bestD) { best = e; bestD = d; } }
    if (game.boss && game.boss.hp > 0) { const d = C.distance(player.x, player.y, game.boss.x, game.boss.y); if (d < bestD) best = game.boss; }
    return best;
  }
  function fireBreath() {
    if (player.fireCd > 0 || player.energy < 8 || game.state !== 'run') return;
    player.fireCd = .28; player.energy = Math.max(0, player.energy - 8);
    let ax = input.aimX, ay = input.aimY;
    if (input.usingTouch) { const n = nearestEnemy(); if (n) { const a = C.normalize(n.x - player.x, n.y - player.y); ax = a.x; ay = a.y; } }
    const aim = C.normalize(ax, ay); if (!aim.x && !aim.y) { aim.x = Math.cos(player.angle); aim.y = Math.sin(player.angle); }
    player.angle = Math.atan2(aim.y, aim.x);
    const range = player.form === 'fire' ? 205 : 168, cone = .62;
    let hitSomething = false;
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - player.x, dy = e.y - player.y, dist = Math.hypot(dx, dy);
      if (dist < range + e.r && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - player.angle), Math.cos(Math.atan2(dy, dx) - player.angle))) < cone) {
        e.hp -= player.form === 'fire' ? 30 : 24; e.hurt = .25; burst(e.x, e.y, '#ffad69', 7, 90); hitSomething = true;
        if (e.hp <= 0) killEnemy(e);
      }
    }
    const b = game.boss;
    if (b && b.hp > 0) {
      const dx = b.x - player.x, dy = b.y - player.y, dist = Math.hypot(dx, dy), delta = Math.atan2(Math.sin(Math.atan2(dy, dx) - player.angle), Math.cos(Math.atan2(dy, dx) - player.angle));
      if (dist < range + b.r && Math.abs(delta) < cone * .95) { b.hp -= player.form === 'fire' ? 25 : 18; b.hit = .2; hitSomething = true; burst(b.x, b.y, '#ffb26b', 10, 110); if (b.hp <= 0) defeatBoss(); }
    }
    particles.push({ x: player.x + aim.x * 35, y: player.y + aim.y * 35, vx: aim.x * 220, vy: aim.y * 220, life: .28, max: .28, color: '#ff9e51', r: player.form === 'fire' ? 18 : 14, flame: true, angle: player.angle });
    if (hitSomething) { player.combo++; } else player.combo = 0;
  }
  function killEnemy(e) {
    if (e.killed) return; e.killed = true; game.kills++; addXp(e.xp); burst(e.x, e.y, e.type === 'hunter' ? '#d7a6b5' : '#d9d39e', 16, 130);
    if (rand() < .65) foods.push(makeFood(e.x + randBetween(-12, 12), e.y + randBetween(-12, 12), 'meat'));
  }
  function defeatBoss() {
    if (game.bossKilled) return; game.bossKilled = true; save.bossClears += 1; saveLocal(); game.boss.hp = 0; addXp(240); game.score += 250; burst(game.boss.x, game.boss.y, '#baffd0', 65, 230); ui.bossbar.classList.remove('show');
    foods.push(makeFood(game.boss.x, game.boss.y, 'golden')); showToast('MOSSFANG DEFEATED! +240 XP');
  }
  function useDash() {
    if (player.dashCd > 0 || game.state !== 'run') return;
    let n = C.normalize(input.moveX, input.moveY); if (!n.x && !n.y) n = { x: Math.cos(player.angle), y: Math.sin(player.angle) };
    player.vx = n.x * 690; player.vy = n.y * 690; player.dashTime = .22; player.dashCd = 4.5; player.invuln = Math.max(player.invuln, .22); player.angle = Math.atan2(n.y, n.x);
    burst(player.x, player.y, '#8feaff', 12, 80);
  }
  function useShield() {
    if (player.shieldCd > 0 || game.state !== 'run') return;
    player.shieldTime = 2.25; player.shieldCd = 9; burst(player.x, player.y, '#9de9ff', 18, 90); showToast('DRAGON SHIELD');
  }
  function update(dt) {
    if (game.state !== 'run') return;
    game.elapsed += dt; game.shake = Math.max(0, game.shake - dt); game.toastTimer -= dt;
    if (game.toastTimer <= 0) ui.toast.classList.remove('show');
    player.fireCd = Math.max(0, player.fireCd - dt); player.dashCd = Math.max(0, player.dashCd - dt); player.shieldCd = Math.max(0, player.shieldCd - dt); player.shieldTime = Math.max(0, player.shieldTime - dt); player.invuln = Math.max(0, player.invuln - dt); player.energy = Math.min(100, player.energy + dt * 2.4);
    if (input.dash) { useDash(); input.dash = false; }
    if (input.shield) { useShield(); input.shield = false; }
    if (input.fire) fireBreath();
    const keyX = (input.keys.has('d') || input.keys.has('arrowright') ? 1 : 0) - (input.keys.has('a') || input.keys.has('arrowleft') ? 1 : 0);
    const keyY = (input.keys.has('s') || input.keys.has('arrowdown') ? 1 : 0) - (input.keys.has('w') || input.keys.has('arrowup') ? 1 : 0);
    let move = C.normalize(keyX + input.moveX, keyY + input.moveY);
    const form = FORMS[player.form], speed = form.speed;
    if (player.dashTime > 0) player.dashTime = Math.max(0, player.dashTime - dt);
    else { const response = Math.min(1, dt * 8); player.vx += (move.x * speed - player.vx) * response; player.vy += (move.y * speed - player.vy) * response; }
    if (!move.x && !move.y && player.dashTime <= 0) { player.vx *= Math.pow(.04, dt); player.vy *= Math.pow(.04, dt); }
    player.x = C.clamp(player.x + player.vx * dt, 34, WORLD.w - 34); player.y = C.clamp(player.y + player.vy * dt, 34, WORLD.h - 34);
    if (Math.hypot(player.vx, player.vy) > 20 && !input.usingTouch) { /* keep mouse aim */ }
    else if (Math.hypot(player.vx, player.vy) > 20 && !input.mouseActive) player.angle = Math.atan2(player.vy, player.vx);
    player.bob += dt * (Math.hypot(player.vx, player.vy) > 20 ? 9 : 3);
    // Collect each item once; no client-side duplicate collection path.
    for (let i = foods.length - 1; i >= 0; i--) {
      const f = foods[i]; f.life += dt;
      if (C.circleHit({ x: player.x, y: player.y, r: player.r * .74 }, f)) {
        const def = FOOD[f.type]; addXp(def.xp); if (def.energy) player.energy = Math.min(100, player.energy + def.energy);
        if (f.type === 'meat') player.hp = Math.min(player.maxHp, player.hp + 7);
        if (f.type === 'golden') { player.hp = Math.min(player.maxHp, player.hp + 20); showToast('GOLDEN FRUIT! +65 XP'); }
        burst(f.x, f.y, def.glow, 9, 95); foods.splice(i, 1); game.score += def.xp;
      }
    }
    // Enemy state machines: grazers flee, hunters and brutes pursue and attack.
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      e.attackCd = Math.max(0, e.attackCd - dt); e.hurt = Math.max(0, e.hurt - dt);
      const dx = player.x - e.x, dy = player.y - e.y, dist = Math.max(1, Math.hypot(dx, dy));
      let desiredX = 0, desiredY = 0;
      if (e.type === 'grazer') {
        if (dist < 205) { desiredX = -dx / dist; desiredY = -dy / dist; }
        else { e.wander -= dt; if (e.wander <= 0) { e.angle += randBetween(-1.9, 1.9); e.wander = randBetween(1, 3); } desiredX = Math.cos(e.angle) * .45; desiredY = Math.sin(e.angle) * .45; }
      } else if (dist < 470) { desiredX = dx / dist; desiredY = dy / dist; e.angle = Math.atan2(dy, dx); }
      else { e.wander -= dt; if (e.wander <= 0) { e.angle += randBetween(-1.5, 1.5); e.wander = randBetween(.8, 2.2); } desiredX = Math.cos(e.angle) * .5; desiredY = Math.sin(e.angle) * .5; }
      e.x = C.clamp(e.x + desiredX * e.speed * dt, 30, WORLD.w - 30); e.y = C.clamp(e.y + desiredY * e.speed * dt, 30, WORLD.h - 30);
      if (dist < player.r + e.r + 3 && e.type !== 'grazer' && e.attackCd <= 0) { damagePlayer(e.damage); e.attackCd = 1.15; e.x -= dx / dist * 18; e.y -= dy / dist * 18; }
    }
    enemies = enemies.filter(e => !e.killed && e.hp > 0);
    game.spawnClock += dt;
    if (game.spawnClock > 3.8 && enemies.length < 16) { spawnEnemy(rand() > .62 ? 'hunter' : 'grazer'); game.spawnClock = 0; }
    if (foods.length < 44 && rand() < dt * 1.6) { const type = rand() < .7 ? 'berry' : rand() < .6 ? 'fire' : 'meat'; foods.push(makeFood(randBetween(70, WORLD.w - 70), randBetween(70, WORLD.h - 70), type)); }
    // Environmental hazards have a visible boundary and a rate-limited damage tick.
    for (const h of hazards) {
      const dist = C.distance(player.x, player.y, h.x, h.y); h.tick -= dt;
      if (dist < h.r + player.r * .5 && h.tick <= 0) { damagePlayer(h.type === 'thorn' ? 9 : 6); h.tick = 1.25; }
    }
    updateBoss(dt);
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(.12, dt); p.vy *= Math.pow(.12, dt); p.life -= dt; }
    particles = particles.filter(p => p.life > 0);
    const targetX = C.clamp(player.x - viewW / 2, 0, WORLD.w - viewW), targetY = C.clamp(player.y - viewH / 2, 0, WORLD.h - viewH);
    camera.x += (targetX - camera.x) * Math.min(1, dt * 5.5); camera.y += (targetY - camera.y) * Math.min(1, dt * 5.5);
    if (game.shake > 0) { camera.x += randBetween(-game.shake * 8, game.shake * 8); camera.y += randBetween(-game.shake * 8, game.shake * 8); }
    updateHud();
  }
  function updateBoss(dt) {
    const b = game.boss; if (!b || b.hp <= 0) return;
    b.hit = Math.max(0, b.hit - dt); const dx = player.x - b.x, dy = player.y - b.y, dist = Math.max(1, Math.hypot(dx, dy));
    b.angle = Math.atan2(dy, dx); b.timer -= dt;
    if (b.state === 'stalk') {
      if (dist > 150) { b.x += dx / dist * 50 * dt; b.y += dy / dist * 50 * dt; }
      if (dist < 265 && b.timer <= 0) { b.state = 'telegraph'; b.timer = 1.05; b.targetX = player.x; b.targetY = player.y; showToast('MOSSFANG IS WINDING UP!'); }
    } else if (b.state === 'telegraph' && b.timer <= 0) {
      if (C.distance(player.x, player.y, b.targetX, b.targetY) < 118) damagePlayer(25);
      burst(b.targetX, b.targetY, '#c5e78a', 22, 150); b.state = 'recover'; b.timer = 1.15; game.shake = .35;
    } else if (b.state === 'recover' && b.timer <= 0) { b.state = 'stalk'; b.timer = 1.2; }
    b.x = C.clamp(b.x, 90, WORLD.w - 90); b.y = C.clamp(b.y, 90, WORLD.h - 90);
    ui.bossFill.style.width = (Math.max(0, b.hp) / b.maxHp * 100) + '%';
  }
  function updateHud() {
    if (!player) return;
    const currentLevelStart = player.level < 5 ? (player.level - 1) * 45 : 180 + (player.level - 5) * 60;
    const next = C.nextLevelXp(player.level); const pct = player.level >= 12 ? 100 : C.clamp((player.xp - currentLevelStart) / Math.max(1, next - currentLevelStart) * 100, 0, 100);
    ui.hpFill.style.width = (player.hp / player.maxHp * 100) + '%'; ui.hpText.textContent = Math.ceil(player.hp) + ' / ' + player.maxHp;
    ui.xpFill.style.width = pct + '%'; ui.xpText.textContent = Math.floor(player.xp) + ' / ' + (player.level >= 12 ? 'MAX' : next);
    ui.energyFill.style.width = player.energy + '%'; ui.energyText.textContent = Math.floor(player.energy) + '%';
    ui.formName.textContent = FORMS[player.form].name; ui.levelText.textContent = 'LV ' + player.level;
    ui.scoreText.textContent = Math.floor(player.xp + game.kills * 32 + game.elapsed * 1.25).toLocaleString(); ui.killsText.textContent = game.kills; ui.timeText.textContent = fmtTime(game.elapsed);
    ui.bestTop.textContent = save.bestScore.toLocaleString();
    updateAbilityButton('fireBtn', player.fireCd, 0, player.energy < 8 ? 'LOW' : '');
    updateAbilityButton('dashBtn', player.dashCd, 4.5);
    updateAbilityButton('shieldBtn', player.shieldCd, 9);
  }
  function updateAbilityButton(id, cd, max, extra) {
    const el = $(id); el.classList.toggle('cooldown', cd > 0.01 || !!extra); el.dataset.left = extra || (cd > 0 ? cd.toFixed(1) : '');
  }

  function drawWorld() {
    const g = ctx.createLinearGradient(0, 0, viewW, viewH); g.addColorStop(0, '#214f35'); g.addColorStop(.52, '#1b422e'); g.addColorStop(1, '#153927');
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
    ctx.save(); ctx.translate(-camera.x, -camera.y);
    // Large soft clearings and paths give the forest depth without external art.
    ctx.fillStyle = 'rgba(150,177,91,.055)';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(360 + i * 370, 270 + (i % 3) * 440, 225, 140, i * .31, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(203,218,126,.12)'; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(130, 1640); ctx.bezierCurveTo(620, 1390, 750, 750, 1330, 890); ctx.bezierCurveTo(1830, 1030, 2030, 430, 2670, 280); ctx.stroke();
    // Grass flecks are spatially deterministic and clustered in a subtle pattern.
    for (let x = Math.floor(camera.x / 90) * 90; x < camera.x + viewW + 90; x += 90) for (let y = Math.floor(camera.y / 90) * 90; y < camera.y + viewH + 90; y += 90) {
      const v = ((x * 17 + y * 23) % 97 + 97) % 97; ctx.strokeStyle = v % 3 ? 'rgba(180,224,133,.11)' : 'rgba(242,221,151,.10)'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) { const ox = (v * (k + 3) * 7) % 75, oy = (v * (k + 5) * 11) % 75; ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.lineTo(x + ox - 3, y + oy - 7); ctx.stroke(); }
    }
    // Forest perimeter.
    ctx.strokeStyle = 'rgba(5,20,15,.7)'; ctx.lineWidth = 28; ctx.strokeRect(18, 18, WORLD.w - 36, WORLD.h - 36);
    for (const h of hazards) drawHazard(h);
    for (const f of foods) drawFood(f);
    for (const r of rocks) drawRock(r);
    const things = trees.map(t => ({ y: t.y, type: 'tree', item: t })).concat(enemies.map(e => ({ y: e.y, type: 'enemy', item: e })), [{ y: player.y, type: 'player', item: player }]);
    if (game.boss && game.boss.hp > 0) things.push({ y: game.boss.y, type: 'boss', item: game.boss });
    things.sort((a, b) => a.y - b.y);
    for (const entry of things) {
      if (entry.y < camera.y - 110 || entry.y > camera.y + viewH + 120) continue;
      if (entry.type === 'tree') drawTree(entry.item);
      else if (entry.type === 'enemy') drawEnemy(entry.item);
      else if (entry.type === 'boss') drawBoss(entry.item);
      else drawPlayer();
    }
    for (const p of particles) drawParticle(p);
    ctx.restore();
  }
  function drawTree(t) {
    const s = t.size; ctx.save(); ctx.translate(t.x, t.y);
    ctx.fillStyle = 'rgba(1,15,10,.28)'; ctx.beginPath(); ctx.ellipse(5, 18 * s, 32 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#674d32'; ctx.fillRect(-5 * s, -9 * s, 10 * s, 34 * s);
    const palettes = t.kind ? ['#315e39', '#477849', '#6b9250'] : ['#1e5a3b', '#2c754a', '#56a35e'];
    for (let i = 0; i < 3; i++) { const yy = -37 * s + i * 15 * s, rr = (25 - i * 2) * s; const gr = ctx.createRadialGradient(-8 * s, yy - 9 * s, 2, 0, yy, rr * 1.3); gr.addColorStop(0, palettes[2]); gr.addColorStop(1, palettes[0]); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc((i - 1) * 7 * s, yy, rr, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(186,231,139,.17)'; ctx.beginPath(); ctx.arc(-11 * s, -41 * s, 9 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function drawRock(r) {
    ctx.save(); ctx.translate(r.x, r.y); ctx.scale(r.size, r.size); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(3, 8, 23, 10, 0, 0, Math.PI * 2); ctx.fill();
    const gr = ctx.createLinearGradient(-15, -18, 13, 15); gr.addColorStop(0, '#8d9974'); gr.addColorStop(.5, '#606e56'); gr.addColorStop(1, '#3e5143'); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(-23, 4); ctx.lineTo(-16, -12); ctx.lineTo(-2, -21); ctx.lineTo(15, -15); ctx.lineTo(24, 2); ctx.lineTo(13, 13); ctx.lineTo(-11, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(224,239,187,.16)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, -9); ctx.lineTo(-2, -18); ctx.lineTo(7, -11); ctx.stroke(); ctx.restore();
  }
  function drawHazard(h) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.fillStyle = h.type === 'thorn' ? 'rgba(116,51,49,.45)' : 'rgba(87,95,54,.42)'; ctx.beginPath(); ctx.ellipse(0, 0, h.r * 1.05, h.r * .62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = h.type === 'thorn' ? 'rgba(255,132,108,.45)' : 'rgba(215,214,112,.34)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(0, 0, h.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    if (h.type === 'thorn') { for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; ctx.fillStyle = '#7b493b'; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -h.r * .56); ctx.lineTo(-7, -h.r * .18); ctx.lineTo(7, -h.r * .18); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    else { for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(191,201,107,.35)'; ctx.beginPath(); ctx.arc(Math.sin(i * 2) * h.r * .35, Math.cos(i * 3) * h.r * .2, 4 + i % 2 * 2, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
  }
  function drawFood(f) {
    const def = FOOD[f.type], bob = Math.sin(game.elapsed * 3 + f.bob) * 3;
    ctx.save(); ctx.translate(f.x, f.y + bob); ctx.shadowColor = def.glow; ctx.shadowBlur = 18;
    if (f.type === 'fire' || f.type === 'orb') {
      ctx.rotate(game.elapsed * (f.type === 'fire' ? 1 : -.7)); ctx.fillStyle = def.color; ctx.beginPath(); ctx.moveTo(0, -f.r); ctx.lineTo(f.r * .75, 0); ctx.lineTo(0, f.r); ctx.lineTo(-f.r * .75, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(-2, -3, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = def.color; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(-f.r * .3, -f.r * .35, f.r * .25, 0, Math.PI * 2); ctx.fill();
      if (f.type === 'golden') { ctx.strokeStyle = '#fff0aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -f.r); ctx.lineTo(1, -f.r - 7); ctx.stroke(); }
    }
    ctx.shadowBlur = 0; ctx.restore();
  }
  function drawEnemy(e) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle); const sc = e.type === 'brute' ? 1.25 : e.type === 'hunter' ? 1 : .78; ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(-1, 13, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    const col = e.hurt > 0 ? '#fff1d7' : e.color; const gr = ctx.createLinearGradient(-10, -15, 15, 17); gr.addColorStop(0, '#e5c7a0'); gr.addColorStop(.28, col); gr.addColorStop(1, '#443d39');
    // Original forest creature with rounded body, plated back and little feet.
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#4f443c'; ctx.beginPath(); ctx.ellipse(-12 + i * 8, 13, 5, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#514239'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 9, -9); ctx.lineTo(-10 + i * 9, -19 - (i % 2) * 4); ctx.lineTo(-4 + i * 9, -8); ctx.fill(); }
    ctx.fillStyle = '#e9e2c5'; ctx.beginPath(); ctx.ellipse(15, -4, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#171b16'; ctx.beginPath(); ctx.arc(18, -5, 2.7, 0, Math.PI * 2); ctx.fill();
    if (e.hp < e.maxHp) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(-17, -27, 34, 4); ctx.fillStyle = '#ff8977'; ctx.fillRect(-17, -27, 34 * Math.max(0, e.hp / e.maxHp), 4); }
    ctx.restore();
  }
  function drawBoss(b) {
    ctx.save(); ctx.translate(b.x, b.y);
    if (b.state === 'telegraph') { ctx.strokeStyle = `rgba(255,112,86,${.35 + Math.sin(game.elapsed * 18) * .18})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.targetX - b.x, b.targetY - b.y, 118 * (1 + (1.05 - b.timer) * .09), 0, Math.PI * 2); ctx.stroke(); }
    ctx.rotate(b.angle); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 26, 69, 27, 0, 0, Math.PI * 2); ctx.fill();
    const gr = ctx.createLinearGradient(-25, -40, 35, 50); gr.addColorStop(0, '#a9c57a'); gr.addColorStop(.5, b.hit > 0 ? '#fff0c9' : '#597d4a'); gr.addColorStop(1, '#263e32');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, 62, 43, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e573b'; ctx.beginPath(); ctx.ellipse(28, -13, 35, 25, -.2, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#9ab66d' : '#506d47'; ctx.beginPath(); ctx.moveTo(-35 + i * 12, -23); ctx.lineTo(-29 + i * 12, -54 - (i % 3) * 7); ctx.lineTo(-19 + i * 12, -20); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#c6d68d'; ctx.beginPath(); ctx.ellipse(56, -2, 19, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffdb76'; ctx.beginPath(); ctx.arc(63, -8, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#192a20'; ctx.beginPath(); ctx.arc(65, -8, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (b.state === 'telegraph') { ctx.fillStyle = 'rgba(255,204,157,.9)'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('MOVE!', b.targetX, b.targetY - 132); }
  }
  function drawPlayer() {
    const form = FORMS[player.form];
    if (player.shieldTime > 0) { ctx.save(); ctx.translate(player.x, player.y); ctx.strokeStyle = `rgba(145,226,255,${.55 + Math.sin(game.elapsed * 12) * .18})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 37 * form.scale, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(133,220,255,.08)'; ctx.fill(); ctx.restore(); }
    if (player.invuln > 0 && Math.floor(game.elapsed * 22) % 2 === 0) return;
    drawDragon(player.x, player.y, player.angle, form, player.bob, game.elapsed, player.dashTime > 0);
  }
  function drawDragon(x, y, angle, form, bob, t, dash) {
    const s = form.scale; ctx.save(); ctx.translate(x, y + Math.sin(bob) * 1.7); ctx.rotate(angle); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(-1, 16, 43, 15, 0, 0, Math.PI * 2); ctx.fill();
    if (dash) { ctx.fillStyle = 'rgba(115,232,255,.18)'; ctx.beginPath(); ctx.ellipse(-35, 0, 46, 22, 0, 0, Math.PI * 2); ctx.fill(); }
    const body = form.body, light = form.light, dark = form.dark, wing = form.wing;
    // Tail with shaded ridge.
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = dark; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-24, 2); ctx.quadraticCurveTo(-43, 11 + Math.sin(t * 5) * 7, -59, -5 + Math.sin(t * 5) * 9); ctx.stroke();
    ctx.strokeStyle = body; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-25, 1); ctx.quadraticCurveTo(-44, 8 + Math.sin(t * 5) * 7, -58, -5 + Math.sin(t * 5) * 9); ctx.stroke();
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(-62, -7 + Math.sin(t * 5) * 9); ctx.lineTo(-77, -19 + Math.sin(t * 5) * 9); ctx.lineTo(-73, 1 + Math.sin(t * 5) * 9); ctx.closePath(); ctx.fill();
    // Animated far wing.
    const flap = Math.sin(t * 8) * 8;
    const wg = ctx.createLinearGradient(-25, -55, 13, 12); wg.addColorStop(0, light); wg.addColorStop(1, dark);
    ctx.fillStyle = wg; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -5); ctx.quadraticCurveTo(-28, -43 - flap, -52, -54 - flap); ctx.lineTo(-39, -22); ctx.lineTo(-57, -35); ctx.lineTo(-36, -3); ctx.lineTo(-15, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,255,235,.28)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(-48, -46 - flap); ctx.moveTo(-22, 5); ctx.lineTo(-45, -27); ctx.stroke();
    // Legs and claws, offset to imply walking.
    for (let i = 0; i < 2; i++) { const ox = i ? 12 : -19, swing = Math.sin(t * 10 + i * Math.PI) * 4; ctx.fillStyle = dark; ctx.beginPath(); ctx.roundRect(ox - 3, 8 + swing, 10, 18, 5); ctx.fill(); ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(ox + 2, 25 + swing, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f2e4b4'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(ox - 3 + k * 5, 26 + swing); ctx.lineTo(ox - 2 + k * 5, 31 + swing); ctx.lineTo(ox + k * 5, 26 + swing); ctx.fill(); } }
    // Body and belly plates.
    const bg = ctx.createLinearGradient(-22, -24, 27, 25); bg.addColorStop(0, light); bg.addColorStop(.38, body); bg.addColorStop(1, dark);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0, 31, 22, -.04, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = form.belly; ctx.beginPath(); ctx.ellipse(9, 8, 19, 11, .12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,57,40,.3)'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(7 + i * 2, 8 + i * 2, 10 - i * 2, .15, Math.PI - .15); ctx.stroke(); }
    // Near wing layered over the body.
    ctx.fillStyle = wing; ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -5); ctx.quadraticCurveTo(-4, -43 + flap, 25, -48 + flap); ctx.lineTo(15, -19); ctx.lineTo(39, -31); ctx.lineTo(29, 1); ctx.lineTo(12, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(233,255,236,.38)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(25, -44 + flap); ctx.moveTo(5, 6); ctx.lineTo(15, -18); ctx.moveTo(13, 10); ctx.lineTo(38, -29); ctx.stroke();
    // Neck and expressive head.
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(27, -6, 15, 12, .22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(39, -15, 16, 13, .12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(47, -8, 14, 8, .12, 0, Math.PI * 2); ctx.fill();
    // Horns and head crest.
    ctx.fillStyle = '#e9d5a4'; ctx.beginPath(); ctx.moveTo(30, -24); ctx.lineTo(26, -39); ctx.lineTo(39, -27); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(42, -25); ctx.lineTo(49, -38); ctx.lineTo(49, -23); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(15, -21); ctx.lineTo(10, -31); ctx.lineTo(26, -25); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.ellipse(43, -17, 5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#10271e'; ctx.beginPath(); ctx.arc(45, -17, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0e2ad'; ctx.beginPath(); ctx.arc(56, -7, 1.8, 0, Math.PI * 2); ctx.fill();
    // Back spines.
    for (let i = 0; i < 5; i++) { const px = -16 + i * 9; ctx.fillStyle = i % 2 ? light : dark; ctx.beginPath(); ctx.moveTo(px, -16); ctx.lineTo(px + 4, -25 - (i % 2) * 3); ctx.lineTo(px + 9, -14); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function drawParticle(p) {
    ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.flame) { ctx.translate(p.x, p.y); ctx.rotate(p.angle); const gr = ctx.createLinearGradient(0, -p.r, 0, p.r); gr.addColorStop(0, '#fff3bd'); gr.addColorStop(.35, '#ffcd69'); gr.addColorStop(1, '#ff6436'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-8, -p.r * .55); ctx.quadraticCurveTo(5, -p.r * 1.4, p.r * 1.5, 0); ctx.quadraticCurveTo(6, p.r * 1.1, -8, p.r * .55); ctx.closePath(); ctx.fill(); }
    else { ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * Math.max(.2, p.life / p.max), 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function drawMinimap() {
    const w = mini.width, h = mini.height; mctx.clearRect(0, 0, w, h); mctx.fillStyle = '#173d2c'; mctx.fillRect(0, 0, w, h);
    mctx.strokeStyle = 'rgba(201,235,166,.15)'; mctx.strokeRect(1, 1, w - 2, h - 2);
    for (const hzd of hazards) { mctx.fillStyle = 'rgba(240,130,91,.45)'; mctx.beginPath(); mctx.arc(hzd.x / WORLD.w * w, hzd.y / WORLD.h * h, 3, 0, Math.PI * 2); mctx.fill(); }
    for (const e of enemies) { mctx.fillStyle = e.type === 'grazer' ? '#e5d29a' : '#ff8477'; mctx.fillRect(e.x / WORLD.w * w - 1, e.y / WORLD.h * h - 1, 3, 3); }
    if (game.boss && game.boss.hp > 0) { mctx.fillStyle = '#ffcb7c'; mctx.beginPath(); mctx.arc(game.boss.x / WORLD.w * w, game.boss.y / WORLD.h * h, 4, 0, Math.PI * 2); mctx.fill(); }
    if (player) { mctx.fillStyle = '#8dffd0'; mctx.beginPath(); mctx.arc(player.x / WORLD.w * w, player.y / WORLD.h * h, 4, 0, Math.PI * 2); mctx.fill(); }
  }
  function render() {
    if (!player) { ctx.fillStyle = '#173d2a'; ctx.fillRect(0, 0, viewW, viewH); return; }
    drawWorld(); drawMinimap();
  }

  // Desktop aim uses the mouse's world-space direction; mobile fire auto-aims the nearest threat.
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { const r = canvas.getBoundingClientRect(); input.mouseX = e.clientX - r.left; input.mouseY = e.clientY - r.top; input.mouseActive = true; if (player) { const n = C.normalize(input.mouseX + camera.x - player.x, input.mouseY + camera.y - player.y); if (n.x + n.y !== 0) { input.aimX = n.x; input.aimY = n.y; player.angle = Math.atan2(n.y, n.x); } } }
  });
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && game.state === 'run') { input.fire = true; } });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') input.fire = false; });
  addEventListener('keydown', e => {
    const key = e.key.toLowerCase(); input.keys.add(key);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) e.preventDefault();
    if (key === 'escape' || key === 'p') { if (game.state === 'run' || game.state === 'paused') setPause(); }
    if (key === ' ') { if (!e.repeat) input.dash = true; }
    if (key === 'q') { if (!e.repeat) input.shield = true; }
    if (key === 'f' || key === 'enter') input.fire = true;
  });
  addEventListener('keyup', e => { const key = e.key.toLowerCase(); input.keys.delete(key); if (key === 'f' || key === 'enter') input.fire = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && game.state === 'run') setPause(); });
  $('pauseTop').addEventListener('click', () => { if (game.state === 'run' || game.state === 'paused') setPause(); });
  $('playBtn').addEventListener('click', startRun);
  $('modesBtn').addEventListener('click', () => { ui.menu.classList.remove('show'); ui.modes.classList.add('show'); });
  $('backModes').addEventListener('click', () => { ui.modes.classList.remove('show'); ui.menu.classList.add('show'); });
  $('evolveBtn').addEventListener('click', applyEvolution);
  $('resumeBtn').addEventListener('click', resume);
  $('restartBtn').addEventListener('click', startRun);
  $('againBtn').addEventListener('click', startRun);
  $('menuBtn').addEventListener('click', () => { hideOverlays(); game.state = 'menu'; ui.menu.classList.add('show'); player = null; });
  $('resultsMenuBtn').addEventListener('click', () => { hideOverlays(); game.state = 'menu'; ui.menu.classList.add('show'); player = null; });
  $('fireBtn').addEventListener('pointerdown', e => { e.preventDefault(); input.usingTouch = true; input.fire = true; });
  $('fireBtn').addEventListener('pointerup', e => { e.preventDefault(); input.fire = false; });
  $('fireBtn').addEventListener('pointercancel', () => input.fire = false);
  $('dashBtn').addEventListener('pointerdown', e => { e.preventDefault(); input.usingTouch = true; input.dash = true; });
  $('shieldBtn').addEventListener('pointerdown', e => { e.preventDefault(); input.usingTouch = true; input.shield = true; });
  // Virtual joystick has a fixed, clamped radius and uses Pointer Events for Android/iOS.
  const joy = $('joy'), knob = $('knob'); let joyPointer = null;
  function setJoy(e) { const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const max = r.width * .34, len = Math.hypot(dx, dy); if (len > max) { dx = dx / len * max; dy = dy / len * max; } input.moveX = dx / max; input.moveY = dy / max; knob.style.left = `calc(50% + ${dx}px)`; knob.style.top = `calc(50% + ${dy}px)`; input.usingTouch = true; }
  joy.addEventListener('pointerdown', e => { joyPointer = e.pointerId; joy.setPointerCapture(e.pointerId); setJoy(e); });
  joy.addEventListener('pointermove', e => { if (joyPointer === e.pointerId) setJoy(e); });
  function resetJoy(e) { if (joyPointer === e.pointerId) { joyPointer = null; input.moveX = input.moveY = 0; knob.style.left = '50%'; knob.style.top = '50%'; } }
  joy.addEventListener('pointerup', resetJoy); joy.addEventListener('pointercancel', resetJoy);

  let last = 0, accumulator = 0; const STEP = 1 / 60;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (game.state === 'run') { accumulator += dt; let loops = 0; while (accumulator >= STEP && loops < 4) { update(STEP); accumulator -= STEP; loops++; } if (loops === 4) accumulator = 0; }
    render(); requestAnimationFrame(frame);
  }
  ui.bestTop.textContent = save.bestScore.toLocaleString();
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
