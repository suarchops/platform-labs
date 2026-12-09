(() => {
  "use strict";
  // Tower Blocks — juego minimal inspirado en tower-stacking. Vanilla JS, sin dependencias.
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const livesEl = document.getElementById("lives");
  const overlay = document.getElementById("overlay");
  const startBtn = document.getElementById("startBtn");
  const toast = document.getElementById("toast");

  const BLOCK_H = 26;
  const BASE_W = 190;
  const GROUND_H = 40;
  const CABLE = 78;
  const CRANE_Y = 52;
  const PERFECT_PX = 9;

  // Física de caída (por segundo, independiente de 60/120Hz).
  // Valores ajustados al Tower Bloxx original: suelta con poco impulso,
  // acelera fuerte y cae rápido (~0,5s desde la grúa).
  // Toca estos 3 si la quieres más lenta/rápida:
  const FALL_V0 = 90;   // velocidad inicial px/s
  const FALL_G = 2600;  // aceleración px/s²
  const FALL_MAX = 950; // tope px/s
  const MIN_W = 14;     // ancho mínimo jugable: menos = bloque perdido

  let best = Number(localStorage.getItem("towerblocks_best") || 0);
  bestEl.textContent = best;

  const S = {
    mode: "menu",
    tower: [],
    swingX: W / 2,
    time: 0,
    speed: 1.4,
    falling: null,
    debris: null,
    particles: [],
    rings: [],
    popups: [],
    camera: 0,
    shake: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    lives: 3,
    glow: 0,
  };

  function groundY() { return H - GROUND_H; }

  function blockHue(level) {
    // Paleta propia: rota por pisos, sin copiar colores del original
    const palette = [222, 172, 262, 188, 24, 330, 140, 200];
    return palette[level % palette.length];
  }

  function reset() {
    S.tower = [{ x: (W - BASE_W) / 2, w: BASE_W, y: groundY(), hue: 222, base: true }];
    S.score = 0;
    S.combo = 0;
    S.maxCombo = 0;
    S.lives = 3;
    S.time = 0;
    S.speed = 1.4;
    S.falling = null;
    S.debris = null;
    S.particles = [];
    S.rings = [];
    S.popups = [];
    S.camera = 0;
    S.shake = 0;
    S.glow = 0;
    S.mode = "swing";
    updateHUD();
    overlay.hidden = true;
    if (toast) toast.hidden = true;
  }

  function updateHUD() {
    scoreEl.textContent = S.score;
    livesEl.textContent = "❤".repeat(S.lives) + "🖤".repeat(Math.max(0, 3 - S.lives));
    if (S.score > best) {
      best = S.score;
      localStorage.setItem("towerblocks_best", String(best));
    }
    bestEl.textContent = best;
  }

  // --- audio suave ---
  let AC = null;
  let toastTimer = 0;
  function showToast(msg, ms = 1000) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), ms);
  }  function beep(freq, dur = 0.12, type = "sine", gain = 0.15, slide = 0) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const o = AC.createOscillator();
      const g = AC.createGain();
      o.type = type;
      o.frequency.value = freq;
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), AC.currentTime + dur);
      g.gain.value = gain;
      g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
      o.connect(g).connect(AC.destination);
      o.start();
      o.stop(AC.currentTime + dur);
    } catch { /* sin audio */ }
  }
  const sfx = {
    drop() { beep(300, 0.2, "sine", 0.05, -120); },
    land() { beep(150, 0.1, "triangle", 0.16); },
    perfect() { beep(620, 0.14, "sine", 0.16); setTimeout(() => beep(840, 0.18, "sine", 0.15), 100); },
    fail() { beep(190, 0.3, "triangle", 0.12, -110); },
    over() { [300, 240, 180].forEach((f, i) => setTimeout(() => beep(f, 0.25, "triangle", 0.14), i * 180)); },
  };

  function top() { return S.tower[S.tower.length - 1]; }

  function craneX() {
    const w = top().w;
    const amp = Math.max(40, W / 2 - w / 2 - 16);
    return W / 2 + Math.sin(S.time * S.speed) * amp;
  }

  function drop() {
    if (S.mode !== "swing") return;
    const w = top().w;
    S.falling = {
      x: S.swingX - w / 2, w,
      y: S.camera + CRANE_Y + CABLE,
      vy: FALL_V0,
      hue: blockHue(S.score),
    };
    S.mode = "falling";
    sfx.drop();
  }

  function land() {
    const f = S.falling;
    const p = top();
    const y = p.y - BLOCK_H;
    const left = Math.max(f.x, p.x);
    const right = Math.min(f.x + f.w, p.x + p.w);
    const overlap = right - left;

    if (overlap < MIN_W) {
      const dir = f.x + f.w / 2 < p.x + p.w / 2 ? -1 : 1;
      S.debris = { x: f.x, w: f.w, y, vy: 140, vx: dir * 190, rot: 0, vr: dir * 6.5, hue: f.hue };
      S.falling = null;
      S.lives -= 1;
      S.combo = 0;
      S.shake = 6;
      sfx.fail();
      updateHUD();
      if (S.lives <= 0) {
        S.mode = "over";
        sfx.over();
        overlay.hidden = false;
        return;
      }
      S.mode = "swing";
      showToast(`¡Fallo! Te quedan ${S.lives} ${S.lives === 1 ? "vida" : "vidas"}`);
      return;
    }

    if (Math.abs(f.x - p.x) <= PERFECT_PX) {
      S.tower.push({ x: p.x, w: p.w, y, hue: f.hue });
      S.score += 1;
      S.combo += 1;
      S.maxCombo = Math.max(S.maxCombo, S.combo);
      const bonus = S.combo >= 3 ? ` ¡COMBO x${S.combo}!` : "";
      S.popups.push({ x: p.x + p.w / 2, y: y - 6, text: "¡PERFECTO!" + bonus, t: 0 });
      S.rings.push({ x: p.x + p.w / 2, y, r: 10, life: 1 });
      burst(p.x + p.w / 2, y);
      S.glow = 1;
      sfx.perfect();
      showToast(S.combo >= 2 ? `🔥 Combo x${S.combo}` : "✨ ¡Perfecto!");
    } else {
      S.tower.push({ x: left, w: overlap, y, hue: f.hue });
      const cutW = f.w - overlap;
      if (cutW > 2) {
        const dir = f.x < p.x ? -1 : 1;
        S.debris = {
          x: dir < 0 ? f.x : right, w: cutW, y,
          vy: 90, vx: dir * 150, rot: 0, vr: dir * 5.5, hue: f.hue,
        };
      }
      S.score += 1;
      S.combo = 0;
      sfx.land();
    }
    S.falling = null;
    S.mode = "swing";
    S.speed = Math.min(3.4, 1.4 + S.score * 0.06);
    updateHUD();
  }

  function burst(x, y) {
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.8 + Math.random() * 2.6) * 60; // px/s
      S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 72, life: 1 });
    }
  }

  function update(dt) {
    S.time += dt;
    if (S.glow > 0) S.glow = Math.max(0, S.glow - dt * 2.4);
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 26);
    if (S.mode === "swing") S.swingX = craneX();

    if (S.mode === "falling" && S.falling) {
      const f = S.falling;
      f.vy = Math.min(FALL_MAX, f.vy + FALL_G * dt);
      f.y += f.vy * dt;
      if (f.y >= top().y - BLOCK_H) {
        f.y = top().y - BLOCK_H;
        land();
      }
    }

    if (S.debris) {
      const d = S.debris;
      d.vy = Math.min(700, d.vy + 1900 * dt);
      d.y += d.vy * dt;
      d.x += d.vx * dt;
      d.rot += d.vr * dt;
      if (d.y > S.camera + H + 120) S.debris = null;
    }

    S.particles = S.particles.filter((p) => p.life > 0);
    for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 360 * dt; p.life -= dt * 1.2; }
    S.rings = S.rings.filter((r) => r.life > 0);
    for (const r of S.rings) { r.r += dt * 90; r.life -= dt * 1.6; }
    S.popups = S.popups.filter((p) => p.t < 1.2);
    for (const p of S.popups) { p.t += dt; p.y -= dt * 32; }

    const targetCam = Math.min(0, top().y - H * 0.58);
    S.camera += (targetCam - S.camera) * Math.min(1, dt * 3.2);
  }

  // ===== dibujo minimal (diseño propio, no copia) =====
  function drawBackground() {
    const t = Math.min(1, S.score / 36);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    // atardecer sobrio que se oscurece con la altura — paleta propia
    g.addColorStop(0, t < 0.5 ? "#1b2440" : "#0d1226");
    g.addColorStop(0.65, t < 0.5 ? "#27315a" : "#171c3a");
    g.addColorStop(1, t < 0.5 ? "#3a3a63" : "#232046");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // montañas geométricas (parallax), en vez de ciudad del original
    ridge(0.15, H - 190, 70, "#ffffff14");
    ridge(0.3, H - 140, 52, "#ffffff1f");

    // puntos flotantes sutiles
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (let i = 0; i < 26; i++) {
      const sx = (i * 97) % W;
      const sy = (i * 61 + S.camera * 0.12) % H;
      const yy = ((sy % H) + H) % H;
      ctx.globalAlpha = 0.12 + 0.12 * Math.sin(S.time * 1.4 + i);
      ctx.fillRect(sx, yy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  function ridge(par, baseY, amp, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    const off = (-S.camera * par) % 200;
    for (let x = -40; x <= W + 40; x += 10) {
      const y = baseY + Math.sin((x + off) * 0.03) * amp * 0.4 + Math.sin((x + off) * 0.011) * amp * 0.6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();
  }

  function drawDeck() {
    const y = groundY() - S.camera;
    ctx.fillStyle = "#111a30";
    ctx.fillRect(0, y + BLOCK_H, W, H);
    ctx.fillStyle = "#2b3a5e";
    ctx.fillRect(0, y + BLOCK_H, W, 6);
  }

  function drawBlock(b) {
    const y = b.y - S.camera;
    if (y > H + 60 || y < -80) return;
    if (!b || !(b.w > 0)) return;
    ctx.save();
    const g = ctx.createLinearGradient(0, y, 0, y + BLOCK_H);
    // bloque liso con degradado, SIN ventanas (evita el parpadeo y la copia)
    g.addColorStop(0, `hsl(${b.hue} 55% 64%)`);
    g.addColorStop(1, `hsl(${b.hue} 50% 44%)`);
    ctx.fillStyle = b.base ? "#0f172a" : g;
    roundRect(b.x, y, b.w, BLOCK_H, 7);
    ctx.fill();
    if (!b.base) {
      ctx.strokeStyle = "rgba(0,0,0,.3)";
      ctx.lineWidth = 2;
      ctx.stroke();
      // brillo superior + sombra inferior (solo si hay ancho suficiente)
      if (b.w > 14) {
        ctx.fillStyle = "rgba(255,255,255,.32)";
        roundRect(b.x + 3, y + 3, b.w - 6, 5, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,.18)";
        roundRect(b.x + 3, y + BLOCK_H - 7, b.w - 6, 4, 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#334155";
      ctx.fillRect(b.x + 10, y + 8, b.w - 20, 4);
      ctx.fillStyle = "#475569";
      ctx.fillRect(b.x + 10, y + 18, b.w - 20, 3);
    }
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    if (!(w > 0) || !(h > 0)) { ctx.beginPath(); return; }
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawCrane() {
    if (S.mode === "over") return;
    const cx = S.mode === "swing" ? S.swingX : (S.falling ? S.falling.x + S.falling.w / 2 : W / 2);

    // viga fina minimal, distinta a la cabina naranja del original
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, CRANE_Y - 30, W, 10);
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.fillRect(0, CRANE_Y - 30, W, 2);

    // carro + imán
    ctx.save();
    ctx.translate(cx, CRANE_Y - 20);
    ctx.fillStyle = "#e2e8f0";
    roundRect(-14, 0, 28, 14, 4);
    ctx.fill();
    ctx.strokeStyle = "#020617";
    ctx.lineWidth = 2;
    ctx.stroke();
    const cableLen = CABLE - 14;
    ctx.strokeStyle = "rgba(226,232,240,.85)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 14 + cableLen); ctx.stroke();
    // imán en U
    ctx.fillStyle = "#f43f5e";
    roundRect(-11, 14 + cableLen, 22, 12, 3);
    ctx.fill();
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(-5, 14 + cableLen, 10, 8);
    ctx.restore();

    if (S.mode === "swing") {
      const w = top().w;
      const bx = S.swingX - w / 2;
      const by = CRANE_Y + CABLE;
      drawBlock({ x: bx, w, y: S.camera + by, hue: blockHue(S.score) });
      // guía central tenue (una sola línea, no dos como antes)
      ctx.save();
      ctx.setLineDash([4, 8]);
      ctx.strokeStyle = "rgba(255,255,255,.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const gx = bx + w / 2;
      ctx.moveTo(gx, by + BLOCK_H - S.camera + 8);
      ctx.lineTo(gx, top().y - S.camera - 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWorld() {
    ctx.save();
    if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    drawBackground();
    drawDeck();
    for (const b of S.tower) drawBlock(b);
    if (S.falling) drawBlock({ x: S.falling.x, w: S.falling.w, y: S.falling.y, hue: S.falling.hue });
    if (S.debris) {
      ctx.save();
      ctx.translate(S.debris.x + S.debris.w / 2, S.debris.y - S.camera + BLOCK_H / 2);
      ctx.rotate(S.debris.rot);
      ctx.translate(-(S.debris.x + S.debris.w / 2), -(S.debris.y - S.camera + BLOCK_H / 2));
      drawBlock(S.debris);
      ctx.restore();
    }
    drawCrane();

    for (const p of S.particles) {
      ctx.globalAlpha = Math.max(0, p.life) * 0.9;
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.arc(p.x, p.y - S.camera, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const r of S.rings) {
      ctx.globalAlpha = Math.max(0, r.life) * 0.8;
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y - S.camera, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // textos DENTRO del juego: avisos de perfecto / combo
    ctx.textAlign = "center";
    for (const p of S.popups) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / 1.2);
      ctx.font = "800 17px system-ui";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(0,0,0,.6)";
      ctx.strokeText(p.text, p.x, p.y - S.camera);
      ctx.fillStyle = "#fde68a";
      ctx.fillText(p.text, p.x, p.y - S.camera);
    }
    ctx.globalAlpha = 1;

    if (S.glow > 0) {
      ctx.fillStyle = `rgba(253,230,138,${(S.glow * 0.12).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // textos DENTRO del juego: población + fin de partida
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.fillRect(8, H - 30, 168, 22);
    ctx.fillStyle = "#fff";
    ctx.font = "12px system-ui";
    ctx.fillText(`👥 Población: ${S.score * 12}`, 14, H - 15);

    if (S.mode === "over") {
      ctx.save();
      ctx.fillStyle = "rgba(5,8,20,.55)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.font = "800 30px system-ui";
      ctx.fillText(`${S.score} ${S.score === 1 ? "piso" : "pisos"}`, W / 2, H / 2 - 110);
      ctx.font = "600 15px system-ui";
      ctx.fillStyle = "#cbd5f5";
      ctx.fillText(`Récord: ${best}`, W / 2, H / 2 - 84);
      if (S.maxCombo >= 2) {
        ctx.fillStyle = "#fde68a";
        ctx.font = "800 15px system-ui";
        ctx.fillText(`Combo x${S.maxCombo}`, W / 2, H / 2 - 60);
      }
      ctx.fillStyle = "#9fb0d6";
      ctx.font = "500 13px system-ui";
      ctx.fillText("Toca para jugar otra vez", W / 2, H / 2 + 72);
      ctx.restore();
    }
    ctx.restore();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (S.mode !== "menu") update(dt);
    else {
      S.time += dt;
      if (S.tower.length) S.swingX = W / 2 + Math.sin(S.time * 1.4) * 120;
    }
    drawWorld();
    requestAnimationFrame(frame);
  }

  function primaryAction() {
    if (S.mode === "menu" || S.mode === "over") { reset(); return; }
    drop();
  }
  startBtn.addEventListener("click", (e) => { e.stopPropagation(); primaryAction(); });
  canvas.addEventListener("pointerdown", primaryAction);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowDown") { e.preventDefault(); primaryAction(); }
    if (e.code === "Enter" && (S.mode === "menu" || S.mode === "over")) primaryAction();
  });

  reset();
  S.mode = "menu";
  overlay.hidden = false;
  requestAnimationFrame(frame);
})();
