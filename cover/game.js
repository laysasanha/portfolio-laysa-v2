/* pixel-hunt v2 — replaces the original maze canvas on the home page */
(function () {
  "use strict";

  var MAZES = [
    ["#####################",
     "#o.................o#",
     "#.##.###.#.#.###.##.#",
     "#...................#",
     "#.##.#.###-###.#.##.#",
     "#....#.#GGGGG#.#....#",
     "####.#.#######.#.####",
     "    ......P......    ",
     "####.###.###.###.####",
     "#...................#",
     "#.##.####.#.####.##.#",
     "#o.................o#",
     "#####################"],
    ["#####################",
     "#o..#.....#.....#..o#",
     "#.#.#.###.#.###.#.#.#",
     "#.#...............#.#",
     "#...##.###-###.##...#",
     "###.#..#GGGGG#..#.###",
     "###.#..#######..#.###",
     "    ......P......    ",
     "###.#.###.#.###.#.###",
     "#.....#.......#.....#",
     "#.###.#.#####.#.###.#",
     "#o.................o#",
     "#####################"]
  ];
  var COLS = 21, ROWS = 13;
  var DOOR = { x: 10, y: 4 }, EXIT = { x: 10, y: 3 }, HOME = { x: 10, y: 5 };
  var DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]]; // up, left, down, right (tie-break order)
  var BUGS = [
    { name: "crash", color: "#ff4f6d", corner: [19, 0], delay: 0 },
    { name: "layout", color: "#ff8ad8", corner: [1, 0], delay: 2.5 },
    { name: "typo", color: "#3fd0ff", corner: [19, 12], delay: 6 },
    { name: "lag", color: "#ffb020", corner: [1, 12], delay: 10 }
  ];
  var BASE = ((document.currentScript && document.currentScript.src) || "/portfolio-laysa-v2/cover/game.js").replace(/game\.js.*$/, "");
  var DOGS = [
    { id: "teddy", name: "Teddy", ring: "#ffffff", tag: "#5b4cf5", jaw: [39, 61, 78.5, 87] },
    { id: "bernardo", name: "Bernardo", ring: "#ffd36b", tag: "#ff6a3d", jaw: [37, 63, 68.5, 80] },
    { id: "frederyco", name: "Frederyco", ring: "#e58a3c", tag: "#18a058", jaw: [35, 65, 67.5, 83] }
  ];
  DOGS.forEach(function (d) { d.img = new Image(); d.img.src = BASE + "dogs/" + d.id + ".svg?v=11"; });
  var LIME = "#c6f26b", SEL = "#5b4cf5", SEL2 = "#8b80f9";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  /* ---------- tiny synth ---------- */
  var actx = null, muted = store("ph-muted") === "1";
  function beep(f1, f2, dur, type, vol) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "square"; o.frequency.setValueAtTime(f1, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  var SFX = {
    waka: function (a) { beep(a ? 520 : 380, a ? 380 : 520, 0.07, "triangle", 0.05); },
    power: function () { beep(220, 880, 0.35, "sawtooth", 0.035); },
    eat: function () { beep(300, 1400, 0.18, "square", 0.04); },
    bonus: function () { beep(660, 1320, 0.12, "triangle", 0.05); setTimeout(function () { beep(990, 1760, 0.14, "triangle", 0.05); }, 90); },
    die: function () { beep(700, 60, 0.9, "sawtooth", 0.04); },
    clear: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, 0, 0.16, "triangle", 0.05); }, i * 110); }); },
    start: function () { [392, 523, 659].forEach(function (f, i) { setTimeout(function () { beep(f, 0, 0.12, "triangle", 0.045); }, i * 130); }); }
  };

  function init() {
    var maze = document.querySelector(".hero .maze");
    if (!maze || maze.dataset.ph) return;
    var oldCanvas = maze.querySelector("canvas");
    if (!oldCanvas) return;
    maze.dataset.ph = "2";

    // hide the original React-driven pieces, keep its frame
    oldCanvas.style.display = "none"; oldCanvas.tabIndex = -1; oldCanvas.setAttribute("aria-hidden", "true");
    [".maze-score", ".maze-pad", ".maze-foot"].forEach(function (s) { var n = maze.querySelector(s); if (n) n.style.display = "none"; });
    var label = maze.querySelector(".maze-bar .dim"); if (label) label.textContent = "· v2 · protótipo jogável";

    var bar = maze.querySelector(".maze-bar");
    var hud = el("div", "ph-hud");
    hud.innerHTML = '<span class="ph-lives" aria-label="Vidas"></span><span class="ph-lvl">NÍVEL 1</span><span class="ph-best">REC 0</span>' +
      '<button type="button" class="ph-mute" aria-label="Som"></button><span class="ph-score" aria-live="polite">0 px</span>';
    bar.appendChild(hud);
    var cv = el("canvas", "ph-canvas");
    cv.tabIndex = 0; cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", "Joguinho pixel-hunt: escolha o Teddy, o Bernardo ou o Frederyco, coma os biscoitos e fuja dos bugs. Clique e use as setas ou WASD; no celular, deslize o dedo. Espaço pausa.");
    maze.insertBefore(cv, oldCanvas);
    var pad = el("div", "ph-pad");
    pad.setAttribute("aria-hidden", "true");
    pad.innerHTML = '<button type="button" tabindex="-1" data-d="1">←</button><button type="button" tabindex="-1" data-d="0">↑</button><button type="button" tabindex="-1" data-d="2">↓</button><button type="button" tabindex="-1" data-d="3">→</button>';
    maze.insertBefore(pad, oldCanvas.nextSibling);
    var foot = el("div", "ph-foot", '<span class="ph-tip"></span><span class="mono muted">setas / WASD · espaço pausa · feito em Canvas</span>');
    maze.appendChild(foot);

    var Q = function (s) { return hud.querySelector(s); };
    var elScore = Q(".ph-score"), elLives = Q(".ph-lives"), elLvl = Q(".ph-lvl"), elBest = Q(".ph-best"), elMute = Q(".ph-mute"), elTip = foot.querySelector(".ph-tip");
    var ctx = cv.getContext("2d");

    /* ---------- state ---------- */
    var grid, pellets, total, level = 1, score = 0, best = +store("ph-best") || 0, lives = 3;
    var player, bugs, state = "idle", stateT = 0, frightT = 0, combo = 0, modeT = 0, modeIdx = 0, clock = 0;
    var bonus = null, bonusDone = false, fx = [], shake = 0, wakaFlip = false, lastWaka = 0, newBest = false;
    var dogIdx = Math.max(0, DOGS.map(function (d) { return d.id; }).indexOf(store("ph-dog")));
    var tile = 20, ox = 0, oy = 0, W = 0, H = 0;
    var MODES = [7, 20, 7, 20, 5, 20, 5, 1e9]; // scatter/chase alternation (seconds)

    function setTip(t) { elTip.textContent = t; }
    function updHud() {
      elScore.textContent = score + " px";
      elLvl.textContent = "NÍVEL " + level;
      elBest.textContent = "REC " + Math.max(best, score);
      var h = ""; for (var i = 0; i < 3; i++) h += '<img alt="" src="' + DOGS[dogIdx].img.src + '" class="' + (i < lives ? "on" : "") + '">';
      elLives.innerHTML = h;
      elMute.textContent = muted ? "🔇" : "🔊";
      elMute.setAttribute("aria-pressed", String(!muted));
    }

    function loadMaze() {
      var src = MAZES[(level - 1) % MAZES.length];
      grid = src.map(function (r) { return r.split(""); });
      pellets = 0;
      grid.forEach(function (r, y) { r.forEach(function (c, x) { if (c === "P") r[x] = " "; if (c === "." || c === "o") pellets++; }); });
      total = pellets; bonus = null; bonusDone = false;
    }
    function resetActors() {
      player = { x: 10, y: 7, dir: [0, 0], want: [0, 0], prog: 0, mouth: 0 };
      var start = [[10, 3], [10, 5], [9, 5], [11, 5]];
      bugs = BUGS.map(function (b, i) {
        return { i: i, name: b.name, color: b.color, corner: b.corner, x: start[i][0], y: start[i][1],
          dir: i === 0 ? [-1, 0] : [0, 0], prog: 0, mode: i === 0 ? "out" : "house",
          wait: b.delay * Math.max(0.35, 1 - (level - 1) * 0.15), fright: false, bob: i };
      });
      frightT = 0; combo = 0; modeT = 0; modeIdx = 0;
    }
    function newGame() { level = 1; score = 0; lives = 3; newBest = false; loadMaze(); resetActors(); go("ready"); SFX.start(); updHud(); }
    function go(s) { state = s; stateT = 0;
      setTip({ ready: "Prepare-se…", run: "Coma os biscoitos. Os ossões fazem os bugs fugirem!", paused: "Pausado. Espaço ou clique para voltar.",
        dying: "Um bug te pegou!", clear: "Layout aprovado! Próximo nível…", over: "Fim de jogo. Clique para tentar de novo.", idle: "Clique no jogo para começar." }[s] || "");
    }

    /* ---------- grid helpers ---------- */
    function cell(x, y) { if (y < 0 || y >= ROWS) return "#"; if (x < 0 || x >= COLS) return grid[y][0] === " " ? " " : "#"; return grid[y][x]; }
    function walk(x, y, who) {
      var c = cell(x, y);
      if (c === "#") return false;
      if (c === "-" || c === "G") return who && (who.mode === "eyes" || who.mode === "house" || who.mode === "leave");
      return true;
    }
    function wrap(e) { if (e.x < 0) e.x = COLS - 1; else if (e.x >= COLS) e.x = 0; }
    function pos(e) { return [e.x + e.dir[0] * e.prog, e.y + e.dir[1] * e.prog]; }
    function reverse(e) {
      if (!(e.dir[0] || e.dir[1])) return;
      if (e.prog > 0) { e.x += e.dir[0]; e.y += e.dir[1]; wrap(e); e.prog = 1 - e.prog; }
      e.dir = [-e.dir[0], -e.dir[1]];
    }
    function d2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

    /* ---------- player ---------- */
    function steer(d) {
      if (state === "idle" || state === "over") { newGame(); }
      if (state === "paused") go("run");
      player.want = d;
      // instant reverse
      if (player.prog > 0 && d[0] === -player.dir[0] && d[1] === -player.dir[1] && (d[0] || d[1])) {
        player.x += player.dir[0]; player.y += player.dir[1]; wrap(player); player.prog = 1 - player.prog; player.dir = d;
      }
    }
    function playerTile() {
      var p = player;
      if ((p.want[0] || p.want[1]) && walk(p.x + p.want[0], p.y + p.want[1])) p.dir = p.want;
      if (!walk(p.x + p.dir[0], p.y + p.dir[1])) p.dir = [0, 0];
      var c = grid[p.y][p.x];
      if (c === "." || c === "o") {
        grid[p.y][p.x] = " "; pellets--; p.bite = c === "o" ? 1.4 : 1;
        score += c === "o" ? 5 : 1;
        if (clock - lastWaka > 0.09) { SFX.waka(wakaFlip = !wakaFlip); lastWaka = clock; }
        spark(p.x, p.y, c === "o" ? 12 : 3, c === "o" ? "#ffb648" : "#e9b46a");
        if (c === "o") {
          frightT = Math.max(2.5, 7 - (level - 1) * 0.8); combo = 0; SFX.power();
          bugs.forEach(function (b) { if (b.mode === "out") { b.fright = true; reverse(b); } else if (b.mode === "house" || b.mode === "leave") b.fright = true; });
        }
        if (!bonusDone && !bonus && pellets < total * 0.55) { bonus = { x: 10, y: 7, t: 9 }; bonusDone = true; }
        updHud();
      }
      if (bonus && p.x === bonus.x && p.y === bonus.y) {
        score += 50; floatText(bonus.x, bonus.y, "+50 🐾", "#fff"); spark(bonus.x, bonus.y, 14, "#ff6a3d"); SFX.bonus(); bonus = null; updHud();
      }
      if (pellets <= 0) { go("clear"); SFX.clear(); }
    }

    /* ---------- bugs ---------- */
    function target(b) {
      if (b.mode === "eyes") return HOME;
      if (b.mode === "leave" || b.mode === "house") return EXIT;
      var p = player, pd = (p.dir[0] || p.dir[1]) ? p.dir : [1, 0];
      var scatter = modeIdx % 2 === 0;
      if (scatter) return { x: b.corner[0], y: b.corner[1] };
      if (b.i === 0) return { x: p.x, y: p.y };
      if (b.i === 1) return { x: p.x + pd[0] * 4, y: p.y + pd[1] * 4 };
      if (b.i === 2) { var a = { x: p.x + pd[0] * 2, y: p.y + pd[1] * 2 }, r = bugs[0]; return { x: 2 * a.x - r.x, y: 2 * a.y - r.y }; }
      return d2(b.x, b.y, p.x, p.y) > 36 ? { x: p.x, y: p.y } : { x: b.corner[0], y: b.corner[1] };
    }
    function bugTile(b) {
      if (b.mode === "eyes" && b.x === HOME.x && b.y === HOME.y) { b.mode = "leave"; b.fright = false; }
      if (b.mode === "leave" && b.x === EXIT.x && b.y === EXIT.y) { b.mode = "out"; }
      var opts = [];
      for (var k = 0; k < 4; k++) {
        var d = DIRS[k];
        var rev = d[0] === -b.dir[0] && d[1] === -b.dir[1] && (b.dir[0] || b.dir[1]);
        if (rev && (b.mode === "out" || b.mode === "eyes")) continue;
        if (b.mode === "out" && (cell(b.x + d[0], b.y + d[1]) === "-")) continue;
        if (walk(b.x + d[0], b.y + d[1], b)) opts.push(d);
      }
      if (!opts.length) { b.dir = [-b.dir[0], -b.dir[1]]; return; }
      if (b.fright && b.mode === "out") { b.dir = opts[Math.floor(Math.random() * opts.length)]; return; }
      var t = target(b), bestD = 1e9, pick = opts[0];
      opts.forEach(function (d) { var v = d2(b.x + d[0], b.y + d[1], t.x, t.y); if (v < bestD) { bestD = v; pick = d; } });
      b.dir = pick;
    }
    function bugSpeed(b) {
      if (b.mode === "eyes") return 11;
      if (b.mode === "leave") return 3;
      var base = Math.min(4.2 + (level - 1) * 0.45, 6.2);
      if (b.fright) return 2.6;
      if (b.y === 7 && (b.x < 4 || b.x > 16)) return base * 0.55; // tunnel
      return base;
    }

    function move(e, speed, dt, onTile) {
      if (!(e.dir[0] || e.dir[1])) { onTile(); if (!(e.dir[0] || e.dir[1])) return; }
      e.prog += speed * dt;
      var guard = 0;
      while (e.prog >= 1 && guard++ < 4) {
        e.x += e.dir[0]; e.y += e.dir[1]; wrap(e); e.prog -= 1;
        onTile();
        if (!(e.dir[0] || e.dir[1])) { e.prog = 0; break; }
      }
    }

    /* ---------- fx ---------- */
    function spark(x, y, n, color) {
      if (reduce) return;
      for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, s = 1.5 + Math.random() * 3; fx.push({ k: "p", x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45, c: color }); }
    }
    function floatText(x, y, t, c) { fx.push({ k: "t", x: x + 0.5, y: y + 0.3, vx: 0, vy: -1.2, life: 1, t: t, c: c }); }

    /* ---------- update ---------- */
    function update(dt) {
      clock += dt; stateT += dt;
      if (shake > 0) shake = Math.max(0, shake - dt * 18);
      fx = fx.filter(function (f) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.92; f.vy *= 0.92; return f.life > 0; });
      if (state === "ready" && stateT > 1.8) go("run");
      if (state === "dying" && stateT > 1.5) {
        if (lives <= 0) {
          if (score > best) { best = score; store("ph-best", best); newBest = true; }
          go("over"); updHud();
        } else { resetActors(); go("ready"); }
      }
      if (state === "clear" && stateT > 1.8) { level++; loadMaze(); resetActors(); go("ready"); updHud(); }
      if (state !== "run") return;

      player.mouth += dt * 11; if (player.bite) player.bite = Math.max(0, player.bite - dt * 5);
      if (frightT > 0) { frightT -= dt; if (frightT <= 0) { bugs.forEach(function (b) { b.fright = false; }); combo = 0; } }
      else { modeT += dt; if (modeT > MODES[modeIdx]) { modeT = 0; modeIdx++; bugs.forEach(function (b) { if (b.mode === "out" && !b.fright) reverse(b); }); } }
      if (bonus) { bonus.t -= dt; if (bonus.t <= 0) bonus = null; }

      move(player, 5.4 + Math.min(level - 1, 4) * 0.15, dt, playerTile);
      if (state !== "run") return;

      bugs.forEach(function (b) {
        if (b.mode === "house") {
          b.wait -= dt;
          if (b.wait <= 0) { b.mode = "leave"; }
          else return;
        }
        move(b, bugSpeed(b), dt, function () { bugTile(b); });
        var bp = pos(b), pp = pos(player);
        if (b.mode === "out" && d2(bp[0], bp[1], pp[0], pp[1]) < 0.45) {
          if (b.fright) {
            combo++; var pts = 20 * Math.pow(2, combo - 1); score += pts; updHud();
            floatText(bp[0], bp[1], "+" + pts, "#a8d8ff"); spark(bp[0], bp[1], 12, b.color); SFX.eat();
            b.mode = "eyes"; b.fright = false;
          } else {
            lives--; updHud(); go("dying"); SFX.die(); shake = reduce ? 0 : 6;
          }
        }
      });
    }

    /* ---------- draw ---------- */
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tile = Math.min(W / COLS, H / ROWS); ox = (W - tile * COLS) / 2; oy = (H - tile * ROWS) / 2;
    }
    function C(x) { return ox + x * tile + tile / 2; }
    function R(y) { return oy + y * tile + tile / 2; }

    function drawWalls() {
      var flash = state === "clear" && Math.floor(stateT * 6) % 2;
      ctx.save();
      ctx.strokeStyle = flash ? "#fff" : SEL2; ctx.shadowColor = flash ? "#fff" : SEL; ctx.shadowBlur = 12;
      ctx.lineWidth = Math.max(2, tile * 0.12); ctx.lineCap = "round";
      ctx.beginPath();
      for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
        if (grid[y][x] !== "#") continue;
        var cx = C(x), cy = R(y), lone = true;
        if (x + 1 < COLS && grid[y][x + 1] === "#") { ctx.moveTo(cx, cy); ctx.lineTo(cx + tile, cy); lone = false; }
        if (y + 1 < ROWS && grid[y + 1][x] === "#") { ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + tile); lone = false; }
        if (lone && !(x > 0 && grid[y][x - 1] === "#") && !(y > 0 && grid[y - 1][x] === "#")) { ctx.moveTo(cx - 1, cy); ctx.lineTo(cx + 1, cy); }
      }
      ctx.stroke(); ctx.restore();
      // door
      ctx.fillStyle = "#ff8ad8"; ctx.fillRect(C(DOOR.x) - tile * 0.45, R(DOOR.y) - 1.5, tile * 0.9, 3);
    }
    // biscuit sprites (cached per tile size)
    var bisc = {};
    function bone(g, w, h, fill, edge, dots) {
      var r = h * 0.42, x0 = -w / 2 + r, x1 = w / 2 - r;
      g.beginPath();
      g.arc(x0, -h / 2 + r * 0.95, r, 0, 6.29); g.arc(x0, h / 2 - r * 0.95, r, 0, 6.29);
      g.arc(x1, -h / 2 + r * 0.95, r, 0, 6.29); g.arc(x1, h / 2 - r * 0.95, r, 0, 6.29);
      g.rect(x0, -h * 0.26, x1 - x0, h * 0.52);
      g.fillStyle = edge; g.fill();
      g.save(); g.scale(0.84, 0.8);
      g.beginPath();
      g.arc(x0, -h / 2 + r * 0.95, r, 0, 6.29); g.arc(x0, h / 2 - r * 0.95, r, 0, 6.29);
      g.arc(x1, -h / 2 + r * 0.95, r, 0, 6.29); g.arc(x1, h / 2 - r * 0.95, r, 0, 6.29);
      g.rect(x0, -h * 0.26, x1 - x0, h * 0.52);
      g.fillStyle = fill; g.fill(); g.restore();
      if (dots) { g.fillStyle = edge; [[-0.22, -0.06], [0, 0.08], [0.22, -0.06]].forEach(function (d) { g.beginPath(); g.arc(d[0] * w, d[1] * h, Math.max(0.8, h * 0.07), 0, 6.29); g.fill(); }); }
    }
    function biscuit(kind) {
      var key = kind + "@" + Math.round(tile);
      if (bisc[key]) return bisc[key];
      var dpr = Math.min(window.devicePixelRatio || 1, 2), size = Math.ceil(tile * 1.4), cvs = document.createElement("canvas");
      cvs.width = cvs.height = size * dpr; var g = cvs.getContext("2d"); g.scale(dpr, dpr); g.translate(size / 2, size / 2);
      if (kind === "s") { g.rotate(-0.35); bone(g, tile * 0.5, tile * 0.24, "#e9b46a", "#9a5f24", false); }
      else { g.rotate(-0.5); bone(g, tile * 1.0, tile * 0.46, "#f2c27a", "#8a5220", true); }
      bisc[key] = { c: cvs, s: size }; return bisc[key];
    }
    function drawPellets() {
      var sm = biscuit("s"), bg = biscuit("b");
      for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
        var c = grid[y][x], cx = C(x), cy = R(y);
        if (c === ".") ctx.drawImage(sm.c, cx - sm.s / 2, cy - sm.s / 2, sm.s, sm.s);
        else if (c === "o") {
          var k = 1 + 0.1 * Math.sin(clock * 6 + x);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(clock * 3 + y) * 0.15); ctx.scale(k, k);
          ctx.shadowColor = "#ffb648"; ctx.shadowBlur = 16;
          ctx.drawImage(bg.c, -bg.s / 2, -bg.s / 2, bg.s, bg.s); ctx.restore();
        }
      }
    }
    function drawBonus() {
      if (!bonus || (bonus.t < 2 && Math.floor(clock * 8) % 2)) return;
      var cx = C(bonus.x), cy = R(bonus.y), s = tile * 0.5;
      ctx.save(); ctx.translate(cx, cy + Math.sin(clock * 4) * tile * 0.06); ctx.rotate(Math.sin(clock * 3) * 0.15);
      ctx.shadowColor = "#ff6a3d"; ctx.shadowBlur = 16; ctx.fillStyle = "#ff6a3d";
      ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.42, s * 0.34, 0, 0, 6.29); ctx.fill();
      [[-0.5, -0.2], [-0.18, -0.52], [0.18, -0.52], [0.5, -0.2]].forEach(function (t) { ctx.beginPath(); ctx.ellipse(t[0] * s, t[1] * s, s * 0.15, s * 0.19, t[0] * 0.6, 0, 6.29); ctx.fill(); });
      ctx.restore();
    }
    function drawCursor(x, y, dir, scale, rot) {
      var a = (dir[0] || dir[1]) ? Math.atan2(dir[1], dir[0]) + 0.75 * Math.PI : 0;
      var s = tile * 0.82 * scale;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + (rot || 0)); ctx.translate(-s * 0.35, -s * 0.45);
      ctx.shadowColor = SEL2; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s); ctx.lineTo(s * 0.28, s * 0.74); ctx.lineTo(s * 0.5, s * 1.05); ctx.lineTo(s * 0.64, s * 0.98); ctx.lineTo(s * 0.43, s * 0.68); ctx.lineTo(s * 0.78, s * 0.66); ctx.closePath();
      ctx.fillStyle = SEL; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    }
    // open: 0..1 — the jaw drops and shows the inside of the mouth
    function drawDog(d, x, y, r, dir, open, rot) {
      var k = r / 50, j = d.jaw, drop = Math.max(0, Math.min(1, open || 0)) * 13; // in image units
      var tilt = dir[0] ? dir[0] * 0.12 : 0, squash = dir[1] ? 1 + dir[1] * 0.04 : 1;
      var ok = d.img.complete && d.img.naturalWidth;
      k = r / 40;
      ctx.save(); ctx.translate(x, y); ctx.rotate((rot || 0) + tilt); ctx.scale(1, squash);
      if (dir[0] < 0) ctx.scale(-1, 1);
      ctx.scale(k, k); ctx.translate(-50, -50);
      if (!ok) { ctx.fillStyle = d.tag; ctx.fillRect(0, 0, 100, 100); ctx.restore(); return; }
      var jx = j[0], jw = j[1] - j[0], jy = j[2], jh = j[3] - j[2], rad = 5;
      function jawPath(dy) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(jx, jy + dy, jw, jh, [0, 0, rad, rad]); else ctx.rect(jx, jy + dy, jw, jh); }
      // head without the jaw
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 100, 100);
      if (ctx.roundRect) ctx.roundRect(jx, jy, jw, jh, [0, 0, rad, rad]); else ctx.rect(jx, jy, jw, jh);
      ctx.clip(drop > 0.3 ? "evenodd" : "nonzero");
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      ctx.drawImage(d.img, 0, 0, 100, 100); ctx.restore();
      if (drop > 0.3) {
        // mouth inside
        ctx.fillStyle = "#3b1216"; ctx.beginPath(); ctx.ellipse(50, jy + drop * 0.5, jw * 0.44, drop * 0.5 + 2, 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = "#ff7a99"; ctx.beginPath(); ctx.ellipse(50, jy + drop * 0.75, jw * 0.26, Math.max(1, drop * 0.28), 0, 0, 6.29); ctx.fill();
        ctx.fillStyle = "#fff"; [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(50 + s * jw * 0.3, jy); ctx.lineTo(50 + s * jw * 0.22, jy + 3); ctx.lineTo(50 + s * jw * 0.14, jy); ctx.fill(); });
        // lower jaw, dropped
        ctx.save(); jawPath(drop); ctx.clip(); ctx.drawImage(d.img, 0, drop, 100, 100); ctx.restore();
      }
      ctx.restore();
    }
    function tagLabel(text, x, y, color) {
      ctx.font = "600 " + Math.max(9, tile * 0.46) + "px Inter, sans-serif";
      var w = ctx.measureText(text).width + 10, h = Math.max(14, tile * 0.72);
      ctx.fillStyle = color; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, [0, 6, 6, 6]); else ctx.rect(x, y, w, h);
      ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(text, x + 5, y + h * 0.72);
    }
    function drawPlayer() {
      var p = pos(player), x = C(p[0]), y = R(p[1]), d = DOGS[dogIdx], r = tile * 0.64;
      var dir = (player.dir[0] || player.dir[1]) ? player.dir : (player.face || [1, 0]);
      if (state === "dying") {
        var k = Math.min(1, stateT / 1.2);
        if (k < 1) drawDog(d, x, y, r * (1 - k), dir, 0, k * 10);
        return;
      }
      if (player.dir[0] || player.dir[1]) player.face = player.dir;
      var moving = state === "run" && (player.dir[0] || player.dir[1]);
      var chomp = moving ? Math.max(0, Math.sin(player.mouth)) * 0.45 : 0;
      drawDog(d, x, y, r, dir, Math.max(chomp, player.bite || 0));
      tagLabel(d.name, x + r * 0.6, y + r * 0.7, d.tag);
    }
    function selPos(i) { var sp = Math.min(W / 3.6, tile * 4.6); return { x: W / 2 + (i - 1) * sp, y: H / 2 + tile * 1.0, r: Math.min(tile * 1.45, sp * 0.33) }; }
    function drawSelect() {
      ctx.fillStyle = "rgba(14,14,14,.72)"; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.fillStyle = "#fff";
      ctx.font = '600 ' + Math.max(16, tile * 1.0) + 'px "Inter Tight", Inter, sans-serif';
      ctx.fillText("Escolha seu doguinho", W / 2, H / 2 - tile * 2.3);
      DOGS.forEach(function (d, i) {
        var q = selPos(i), on = i === dogIdx, bob = on ? Math.sin(clock * 5) * tile * 0.08 : 0;
        if (on) { ctx.save(); ctx.fillStyle = d.tag; ctx.globalAlpha = 0.35; ctx.shadowColor = d.tag; ctx.shadowBlur = 18; ctx.beginPath(); ctx.ellipse(q.x, q.y + q.r * 1.3, q.r * 0.8, q.r * 0.14, 0, 0, 6.29); ctx.fill(); ctx.restore(); }
        ctx.globalAlpha = on ? 1 : 0.55;
        drawDog(d, q.x, q.y + bob, q.r, [0, 0], on ? Math.max(0, Math.sin(clock * 6)) * 0.9 : 0);
        ctx.globalAlpha = 1;
        ctx.fillStyle = on ? "#fff" : "#9a96b8";
        ctx.font = "600 " + Math.max(11, tile * 0.6) + "px Inter, sans-serif";
        ctx.fillText(d.name, q.x, q.y + q.r + tile * 0.95);
      });
      ctx.font = "500 " + Math.max(9, tile * 0.48) + 'px "JetBrains Mono", monospace'; ctx.fillStyle = "#c9c3fc";
      ctx.fillText("← → ESCOLHE · CLIQUE OU ENTER PARA JOGAR", W / 2, H - tile * 0.8);
      ctx.textAlign = "left";
    }
    function drawBug(b) {
      var p = pos(b), x = C(p[0]), y = R(p[1]);
      if (b.mode === "house") y += Math.sin(clock * 5 + b.bob) * tile * 0.12;
      var l = tile * 0.34, legs = Math.sin(clock * 18 + b.i) * 0.2 * l;
      var blink = b.fright && frightT < 2 && Math.floor(clock * 8) % 2;
      var col = b.fright ? (blink ? "#fff" : "#7aa8ff") : b.color;
      ctx.save(); ctx.translate(x, y);
      if (b.mode !== "eyes") {
        ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(0, 0, l, l * 1.1, 0, 0, 6.29); ctx.fill(); ctx.shadowBlur = 0;
        ctx.strokeStyle = col; ctx.lineWidth = 1.5;
        [-1, 1].forEach(function (s) { [-0.5, 0, 0.5].forEach(function (o, j) {
          ctx.beginPath(); ctx.moveTo(s * l * 0.8, o * l); ctx.lineTo(s * l * 1.4, o * l + 0.2 * l + (j % 2 ? legs : -legs)); ctx.stroke(); }); });
        ctx.beginPath(); ctx.moveTo(-0.3 * l, -l); ctx.lineTo(-0.6 * l, -1.5 * l); ctx.moveTo(0.3 * l, -l); ctx.lineTo(0.6 * l, -1.5 * l); ctx.stroke();
      }
      // eyes look where they go
      var ex = b.dir[0] * l * 0.12, ey = b.dir[1] * l * 0.12;
      ctx.fillStyle = b.fright ? "#0e0e0e" : "#fff";
      ctx.beginPath(); ctx.arc(-0.35 * l, -0.2 * l, 0.26 * l, 0, 7); ctx.arc(0.35 * l, -0.2 * l, 0.26 * l, 0, 7); ctx.fill();
      if (!b.fright) { ctx.fillStyle = "#0e0e0e"; ctx.beginPath(); ctx.arc(-0.35 * l + ex, -0.2 * l + ey, 0.13 * l, 0, 7); ctx.arc(0.35 * l + ex, -0.2 * l + ey, 0.13 * l, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = "#0e0e0e"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-0.5 * l, 0.45 * l); for (var i = 1; i <= 4; i++) ctx.lineTo(-0.5 * l + i * 0.25 * l, 0.45 * l + (i % 2 ? -0.12 : 0.12) * l); ctx.stroke(); }
      ctx.restore();
    }
    function drawFx() {
      fx.forEach(function (f) {
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 2));
        if (f.k === "p") { ctx.fillStyle = f.c; ctx.fillRect(ox + f.x * tile - 1.5, oy + f.y * tile - 1.5, 3, 3); }
        else { ctx.fillStyle = f.c; ctx.font = "700 " + Math.max(11, tile * 0.6) + 'px "JetBrains Mono", monospace'; ctx.textAlign = "center"; ctx.fillText(f.t, ox + f.x * tile, oy + f.y * tile); ctx.textAlign = "left"; }
      });
      ctx.globalAlpha = 1;
    }
    function overlay(title, sub, dim) {
      ctx.fillStyle = "rgba(14,14,14," + (dim == null ? 0.62 : dim) + ")"; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.fillStyle = "#fff";
      ctx.font = '600 ' + Math.max(18, tile * 1.15) + 'px "Inter Tight", Inter, sans-serif'; ctx.fillText(title, W / 2, H / 2 - 4);
      if (sub) { ctx.font = "500 " + Math.max(10, tile * 0.55) + 'px "JetBrains Mono", monospace'; ctx.fillStyle = "#c9c3fc"; ctx.fillText(sub, W / 2, H / 2 + tile * 1.1); }
      ctx.textAlign = "left";
    }
    function draw() {
      ctx.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.fillStyle = "rgba(255,255,255,.05)";
      for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) ctx.fillRect(C(x) - 0.5, R(y) - 0.5, 1, 1);
      drawWalls(); drawPellets(); drawBonus();
      if (state !== "dying" || stateT < 0.4) bugs.forEach(drawBug);
      drawPlayer(); drawFx();
      ctx.restore();
      if (frightT > 0 && state === "run") {
        ctx.fillStyle = "rgba(122,168,255,.9)"; ctx.fillRect(ox, oy + ROWS * tile - 3, (frightT / Math.max(2.5, 7 - (level - 1) * 0.8)) * COLS * tile, 3);
      }
      if (state === "idle") drawSelect();
      else if (state === "ready") overlay(level > 1 ? "Nível " + level : "Pronto?", stateT < 0.6 ? "3" : stateT < 1.2 ? "2" : "1", 0.35);
      else if (state === "paused") overlay("Pausado", "ESPAÇO OU CLIQUE PARA CONTINUAR");
      else if (state === "over") overlay(newBest ? "Novo recorde! ✦" : DOGS[dogIdx].name + " fez " + score + " px", "NÍVEL " + level + " · CLIQUE PARA JOGAR · ← → TROCA DE DOG", 0.7);
      if (state === "over") { var q0 = DOGS[dogIdx]; drawDog(q0, W / 2, H / 2 - tile * 2.6, tile * 1.1, [0, 0], Math.max(0, Math.sin(clock * 6)) * 0.9); }
      if (state === "clear" && stateT > 0.6) overlay("Layout aprovado! ✦", "+ NÍVEL " + (level + 1), 0.3);
    }

    /* ---------- loop ---------- */
    var last = 0, raf = 0, visible = true;
    function frame(t) {
      if (!cv.isConnected) { raf = 0; return; }
      if (!W || !H || tile < 1) { raf = requestAnimationFrame(frame); return; }
      var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (state !== "paused" && state !== "idle" && state !== "over") update(dt); else clock += dt;
      draw();
      raf = requestAnimationFrame(frame);
    }
    function pause() { if (state === "run" || state === "ready") go("paused"); }

    /* ---------- input ---------- */
    var KEYS = { ArrowUp: 0, KeyW: 0, ArrowLeft: 1, KeyA: 1, ArrowDown: 2, KeyS: 2, ArrowRight: 3, KeyD: 3 };
    function active() { return document.activeElement === cv || (state !== "idle" && state !== "over" && visible); }
    window.addEventListener("keydown", function (e) {
      if (!document.body.contains(cv) || e.metaKey || e.ctrlKey || e.altKey) return;
      var a = document.activeElement;
      if (a && a !== cv && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      if (!active()) return;
      if ((state === "idle" || state === "over") && (e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "KeyA" || e.code === "KeyD")) {
        e.preventDefault(); pickDog(dogIdx + (e.code === "ArrowLeft" || e.code === "KeyA" ? -1 : 1)); return;
      }
      if (e.code in KEYS) { e.preventDefault(); steer(DIRS[KEYS[e.code]]); }
      else if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
        e.preventDefault();
        if (state === "paused") go("run"); else if (state === "run" || state === "ready") { if (e.code !== "Enter") pause(); }
        else if (e.code !== "Escape") newGame();
      }
    });
    var origin = null;
    function pickDog(i) { dogIdx = (i + DOGS.length) % DOGS.length; store("ph-dog", DOGS[dogIdx].id); SFX.waka(true); updHud(); }
    cv.addEventListener("pointerdown", function (e) {
      cv.focus({ preventScroll: true }); origin = { x: e.clientX, y: e.clientY };
      if (state === "idle") {
        var rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
        for (var i = 0; i < DOGS.length; i++) { var q = selPos(i); if (d2(mx, my, q.x, q.y) < (q.r + 10) * (q.r + 10)) { if (i !== dogIdx) { pickDog(i); return; } } }
      }
      if (state === "idle" || state === "over") newGame(); else if (state === "paused") go("run");
    });
    cv.addEventListener("pointermove", function (e) {
      if (!origin || e.pointerType === "mouse") return;
      var dx = e.clientX - origin.x, dy = e.clientY - origin.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
      steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIRS[3] : DIRS[1]) : (dy > 0 ? DIRS[2] : DIRS[0]));
      origin = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("pointerup", function () { origin = null; });
    pad.addEventListener("pointerdown", function (e) { var b = e.target.closest("button"); if (b) { e.preventDefault(); steer(DIRS[+b.dataset.d]); } });
    elMute.addEventListener("click", function () { muted = !muted; store("ph-muted", muted ? "1" : "0"); updHud(); if (!muted) SFX.waka(true); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });
    window.addEventListener("blur", pause);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (!visible) pause(); }, { threshold: 0.25 }).observe(cv);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv); else window.addEventListener("resize", resize);

    window.__ph = function () { return { state: state, p: [player.x, player.y, player.prog], bugs: bugs.map(function (b) { return [b.x, b.y, b.mode]; }), scrollY: window.scrollY }; };
    loadMaze(); resetActors(); resize(); updHud(); go("idle");
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    raf = requestAnimationFrame(frame);
  }

  window.PixelHunt = { init: init, debug: function () { return window.__ph && window.__ph(); } };
  init();
})();
