(function () {
  "use strict";
  var BASE = (document.currentScript && document.currentScript.src.replace(/cover\.js.*$/, "")) || "/portfolio-laysa-v2/cover/";
  var VER = "?v=37";
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tool = "move";

  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  // Wait for React to hydrate before touching the DOM it owns.
  function hydrated() {
    if (!self.__next_f) return true;
    var h = document.querySelector("main") || document.body;
    for (var k in h) if (k.indexOf("__reactFiber") === 0) return true;
    return false;
  }
  function whenReady(fn) {
    var t0 = Date.now();
    (function poll() { if (hydrated() || Date.now() - t0 > 6000) fn(); else setTimeout(poll, 80); })();
  }

  var link = el("link"); link.rel = "stylesheet"; link.href = BASE + "cover.css" + VER;
  document.head.appendChild(link);

  /* ---------- icons ---------- */
  var ICON = {
    move: '<path d="M3 2.5 19 10l-7 2-3 7z" fill="#4f6f12" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>',
    frame: '<path d="M11 1v20M1 11h20" stroke="#4f6f12" stroke-width="1.6"/><path d="M11 1v20M1 11h20" stroke="#fff" stroke-width="4" opacity=".5" style="mix-blend-mode:overlay"/>',
    pen: '<path d="M3 19l2.2-6.6L14 3.6l4.4 4.4-8.8 8.8z" fill="#fff" stroke="#0e0e0e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8.6" cy="13.4" r="1.4" fill="#0e0e0e"/>',
    text: '<path d="M8 3h6M8 19h6M11 3v16" stroke="#0e0e0e" stroke-width="1.8" stroke-linecap="round"/>',
    comment: '<path d="M3 11a8 8 0 1 1 3.4 6.5L2 19l1.6-4A8 8 0 0 1 3 11z" fill="#4f6f12" stroke="#fff" stroke-width="1.5"/><path d="M11 7.5v7M7.5 11h7" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    hand: '<path d="M6 11V5.5a1.5 1.5 0 0 1 3 0V10V3.8a1.5 1.5 0 0 1 3 0V10V4.8a1.5 1.5 0 0 1 3 0V11V7.3a1.5 1.5 0 0 1 3 0V13c0 4-2.6 7-6.5 7-2.6 0-4-1-5.4-3L3.4 13a1.5 1.5 0 0 1 2.4-1.8z" fill="#fff" stroke="#0e0e0e" stroke-width="1.4" stroke-linejoin="round"/>'
  };
  var TBI = {
    move: '<path d="M5 3l14 7-6 1.8L10 18z" fill="currentColor"/>',
    frame: '<path d="M8 3v18M16 3v18M3 8h18M3 16h18" stroke="currentColor" stroke-width="1.7" fill="none"/>',
    pen: '<path d="M4 20l2-6 8-8 4 4-8 8zM14 6l4 4" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round"/>',
    text: '<path d="M5 5h14M12 5v15" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
    comment: '<path d="M4 12a8 8 0 1 1 3 6.2L4 19.5l1-3.4A8 8 0 0 1 4 12z" stroke="currentColor" stroke-width="1.7" fill="none"/>',
    hand: '<path d="M7 12V6a1.4 1.4 0 0 1 2.8 0v5V4.6a1.4 1.4 0 0 1 2.8 0V11V5.6a1.4 1.4 0 0 1 2.8 0V12V8.4a1.4 1.4 0 0 1 2.8 0V14c0 3.8-2.4 6.5-6 6.5-2.4 0-3.8-.9-5-2.8L4.3 14a1.4 1.4 0 0 1 2.3-1.6z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/>'
  };

  /* ---------- custom cursor ---------- */
  var cur, tag, mx = -100, my = -100, tx = -100, ty = -100;
  function initCursor() {
    if (!fine.matches || document.getElementById("cv-cursor")) return;
    cur = el("div");
    cur.id = "cv-cursor"; cur.setAttribute("aria-hidden", "true"); cur.dataset.tool = tool;
    var svgs = "";
    for (var k in ICON) svgs += '<svg data-t="' + k + '" viewBox="0 0 22 22" fill="none">' + ICON[k] + "</svg>";
    cur.innerHTML = '<span class="cv-ico">' + svgs + '</span><span class="cv-tag">You</span>';
    document.body.appendChild(cur);
    tag = cur.querySelector(".cv-tag");
    document.documentElement.classList.add("cv-cur");
    var LINKS = "a,button,[role=button],input,select,textarea,label,summary,canvas,.cv-layers li";
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      if (tx < 0) { tx = mx; ty = my; }
      cur.classList.add("on");
      cur.classList.toggle("link", !!(e.target.closest && e.target.closest(LINKS)));
    }, { passive: true });
    document.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
    window.addEventListener("blur", function () { cur.classList.remove("on"); });
    window.addEventListener("pointerdown", function () { cur.classList.add("down"); });
    window.addEventListener("pointerup", function () { cur.classList.remove("down"); });
    (function loop() {
      var k = reduce ? 1 : 0.22;
      tx += (mx - tx) * k; ty += (my - ty) * k;
      cur.style.transform = "translate(" + mx + "px," + my + "px)";
      tag.style.transform = "translate(" + (tx - mx + 16) + "px," + (ty - my + 20) + "px)";
      requestAnimationFrame(loop);
    })();
  }
  function setTool(t) {
    tool = t;
    if (cur) cur.dataset.tool = t;
    document.querySelectorAll(".cv-tools button[data-tool]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tool === t)); });
  }

  /* ---------- cover ---------- */
  var LAYERS = [
    { n: "Home · Desktop", s: ".hero", i: "frame", type: "Frame" },
    { n: "Laysa Santiago", s: ".hero .sel-box", t: ".hero h1", i: "pen", type: "Vetor" },
    { n: "Tags", s: ".hero .hero-tags", t: ".hero-tags .mono", i: "text", type: "Texto" },
    { n: "Statement", s: ".hero .hero-sub", t: ".hero-sub", i: "text", type: "Texto" },
    { n: "Botão", s: ".hero .hero-cta .btn", t: ".hero-cta .btn", i: "btn", type: "Componente" },
    { n: "Comentário: Laysa", s: ".hero .comment", i: "comment", type: "Comentário" },
    { n: "Agora: Recrutador(a)", s: ".hero .cursor.other", i: "comment", type: "Cursor" },
    { n: "pixel-hunt.fig", s: ".hero .maze", i: "img", type: "Protótipo" }
  ];
  var LI = {
    frame: '<path d="M8 3v18M16 3v18M3 8h18M3 16h18" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    pen: '<path d="M4 20c4-1 6-4 8-8s5-7 8-8" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    text: '<path d="M6 5h12M12 5v14" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    btn: '<path d="M12 3l9 9-9 9-9-9z" stroke="currentColor" stroke-width="1.6" fill="none"/>',
    comment: '<path d="M5 4h14v11H10l-5 4z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/>',
    img: '<rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M4 16l5-4 4 3 3-2 4 3" stroke="currentColor" stroke-width="1.6" fill="none"/>'
  };

  function hex(c) {
    var m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return c || "—";
    var p = m[1].split(",").map(function (x) { return parseFloat(x); });
    if (p.length > 3 && p[3] === 0) return "none";
    return "#" + p.slice(0, 3).map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join("").toUpperCase();
  }

  function initCover() {
    var hero = document.querySelector(".hero");
    var box = hero && hero.querySelector(".sel-box");
    if (!box || hero.dataset.cv) return;
    hero.dataset.cv = "1";
    var heroIn = hero.querySelector(".hero-in");
    var h1 = box.querySelector("h1");
    var tags = hero.querySelector(".hero-tags");
    var sub = hero.querySelector(".hero-sub");
    var cta = hero.querySelector(".hero-cta");
    var wide = window.matchMedia("(min-width: 1180px)");
    var built = [];
    function add(parent, node, before) { before ? parent.insertBefore(node, before) : parent.appendChild(node); built.push(node); return node; }

    // word space (the <br> is hidden on wide screens)
    var br = h1.querySelector("br");
    if (br) h1.insertBefore(el("span", "cv-sp", " "), br);
    // lens: outline view of the name that follows the mouse
    var lens = el("div", "cv-lens"); lens.setAttribute("aria-hidden", "true");
    var clone = h1.cloneNode(true); clone.removeAttribute("id"); lens.appendChild(clone);
    var ring = el("div", "cv-ring", "<i>contorno · vetor</i>");
    add(box, lens); add(box, ring);
    box.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !hero.classList.contains("cv-on")) return;
      var r = box.getBoundingClientRect();
      box.style.setProperty("--x", (e.clientX - r.left) + "px");
      box.style.setProperty("--y", (e.clientY - r.top) + "px");
      lens.style.setProperty("--x", (e.clientX - r.left) + "px");
      lens.style.setProperty("--y", (e.clientY - r.top) + "px");
      box.classList.add("cv-hot");
    });
    box.addEventListener("pointerleave", function () { box.classList.remove("cv-hot"); });

    // canvas chrome
    var vr = add(hero, el("div", "cv-vruler")); vr.setAttribute("aria-hidden", "true");
    var band = el("i", "band"); vr.appendChild(band);
    var G = {};
    ["l", "r", "t", "b"].forEach(function (k) { G[k] = add(hero, el("i", "cv-g " + (k === "l" || k === "r" ? "h" : "v"), "<b></b>")); G[k].setAttribute("aria-hidden", "true"); });
    var hov = add(hero, el("div", "cv-hover", "<b></b>")); hov.setAttribute("aria-hidden", "true");

    // panels
    var lay = el("aside", "cv-panel cv-layers");
    lay.setAttribute("aria-label", "Camadas da capa (decorativo)");
    lay.innerHTML = '<div class="hd"><b>Camadas</b><span>Assets</span><small>Home</small></div><ul>' +
      LAYERS.map(function (L, i) { return '<li data-i="' + i + '"' + (i === 1 ? ' class="on"' : "") + '><svg viewBox="0 0 24 24">' + LI[L.i] + "</svg>" + L.n + "</li>"; }).join("") + "</ul>";
    var des = el("aside", "cv-panel cv-design");
    des.setAttribute("aria-hidden", "true");
    des.innerHTML = '<div class="hd"><b>Design</b><span>Protótipo</span><span>Inspecionar</span></div>' +
      '<div class="sec"><div class="lbl"><span data-k="name"></span><em data-k="type"></em></div><div class="grid">' +
      '<div class="f"><i>X</i><span data-k="x"></span></div><div class="f"><i>Y</i><span data-k="y"></span></div>' +
      '<div class="f"><i>W</i><span data-k="w"></span></div><div class="f"><i>H</i><span data-k="h"></span></div></div></div>' +
      '<div class="sec" data-k="textsec"><div class="lbl">Texto</div><div class="row"><span>Inter Tight</span><span data-k="wt" style="color:var(--muted)"></span></div><div class="grid">' +
      '<div class="f"><i>Aa</i><span data-k="fs"></span></div><div class="f"><i>|A|</i><span data-k="ls"></span></div></div></div>' +
      '<div class="sec"><div class="lbl">Preenchimento</div><div class="row"><span class="sw"><s data-k="sw"></s><span data-k="fill"></span></span><span style="color:var(--muted);font-size:12px">100%</span></div></div>';
    add(heroIn, lay); add(heroIn, des);
    var D = {}; des.querySelectorAll("[data-k]").forEach(function (n) { D[n.dataset.k] = n; });

    // toolbar
    var tb = el("div", "cv-tools"); tb.setAttribute("role", "toolbar"); tb.setAttribute("aria-label", "Ferramentas do cursor");
    var TL = [["move", "Mover", "V"], ["frame", "Frame", "F"], ["pen", "Caneta", "P"], ["text", "Texto", "T"], ["comment", "Comentário", "C"], ["hand", "Mão", "H"]];
    tb.innerHTML = TL.map(function (t) {
      return '<button type="button" data-tool="' + t[0] + '" aria-pressed="' + (t[0] === tool) + '" title="' + t[1] + " (" + t[2] + ')" aria-label="' + t[1] + '"><svg viewBox="0 0 24 24">' + TBI[t[0]] + "</svg></button>";
    }).join("") + '<span class="zoom">100%</span>';
    add(heroIn, tb, cta.nextSibling);
    tb.addEventListener("click", function (e) { var b = e.target.closest("button[data-tool]"); if (b) setTool(b.dataset.tool); });

    // selection + design panel
    var current = 1;
    function rectIn(n) {
      var H = hero.getBoundingClientRect(), r = n.getBoundingClientRect();
      return { x: r.left - H.left, y: r.top - H.top, w: r.width, h: r.height };
    }
    function show(i, outline) {
      var L = LAYERS[i], n = document.querySelector(L.s); if (!n) return;
      var r = rectIn(n);
      D.name.textContent = L.n; D.type.textContent = L.type;
      D.x.textContent = Math.round(r.x); D.y.textContent = Math.round(r.y);
      D.w.textContent = Math.round(r.w); D.h.textContent = Math.round(r.h);
      var tn = L.t && document.querySelector(L.t);
      D.textsec.style.display = tn ? "" : "none";
      if (tn) {
        var cs = getComputedStyle(tn), fs = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;
        D.fs.textContent = Math.round(fs);
        D.ls.textContent = (Math.round(ls / fs * 1000) / 10) + "%";
        D.wt.textContent = ({ 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold" })[cs.fontWeight] || cs.fontWeight;
      }
      var fillN = tn || n, cs2 = getComputedStyle(fillN);
      var c = tn ? cs2.color : (hex(cs2.backgroundColor) === "none" ? getComputedStyle(document.body).backgroundColor : cs2.backgroundColor);
      D.sw.style.background = c; D.fill.textContent = hex(c);
      lay.querySelectorAll("li").forEach(function (li) { li.classList.toggle("on", +li.dataset.i === i); });
      if (outline && i !== 1 && i !== 0) {
        hov.style.left = r.x + "px"; hov.style.top = r.y + "px"; hov.style.width = r.w + "px"; hov.style.height = r.h + "px";
        hov.querySelector("b").textContent = L.n; hov.classList.add("on");
      } else hov.classList.remove("on");
    }
    lay.addEventListener("mouseover", function (e) { var li = e.target.closest("li"); if (li) show(+li.dataset.i, true); });
    lay.addEventListener("mouseleave", function () { show(current, false); });
    lay.addEventListener("click", function (e) {
      var li = e.target.closest("li"); if (!li) return;
      current = +li.dataset.i;
      var n = document.querySelector(LAYERS[current].s);
      if (n && current > 4) n.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      show(current, false);
    });
    hero.addEventListener("mouseover", function (e) {
      if (!wide.matches || e.target.closest(".cv-panel,.cv-tools")) return;
      for (var i = LAYERS.length - 2; i >= 1; i--) {
        if (e.target.closest(LAYERS[i].s)) { show(i, true); return; }
      }
      show(current, false);
    });

    // comment tool: drop a note
    var notes = ["Gostei disso!", "Bora conversar?", "Que capa 👀", "Curti o checkout", "Oi, Laysa! 👋"];
    hero.addEventListener("click", function (e) {
      if (tool !== "comment" || e.target.closest("a,button,canvas,.cv-panel,.cv-tools")) return;
      var H = hero.getBoundingClientRect();
      var p = el("div", "cv-pin", '<span class="av">Y</span><span class="tx">' + notes[Math.floor(Math.random() * notes.length)] + "</span>");
      p.setAttribute("aria-hidden", "true");
      p.style.left = (e.clientX - H.left) + "px"; p.style.top = (e.clientY - H.top - 28) + "px";
      hero.appendChild(p);
      setTimeout(function () { p.classList.add("out"); setTimeout(function () { p.remove(); }, 600); }, 3200);
    });

    // layout
    var sizeTag = box.querySelector(".size");
    function layout() {
      var on = wide.matches;
      hero.classList.toggle("cv-on", on);
      var mz = hero.querySelector(".maze"); if (mz) mz.style.marginTop = "";
      built.forEach(function (n) { if (n !== lens && n !== ring) n.style.display = on ? "" : "none"; });
      if (!on) return;
      tags.style.width = ""; tags.style.minWidth = box.offsetWidth + "px";
      var H = hero.getBoundingClientRect(), B = box.getBoundingClientRect(), S = sub.getBoundingClientRect();
      var vw = document.documentElement.clientWidth;
      var bx = B.left - H.left, by = B.top - H.top, midY = by + B.height / 2, midX = bx + B.width / 2;
      function g(n, x, y, w, h, v) { n.style.left = x + "px"; n.style.top = y + "px"; n.style.width = (w == null ? "" : w + "px"); n.style.height = (h == null ? "" : h + "px"); n.firstChild.textContent = Math.round(v); }
      g(G.l, 22, midY, bx - 22, null, bx);
      g(G.r, B.right - H.left, midY, H.width - (B.right - H.left), null, vw - B.right);
      var top0 = 22;
      g(G.t, midX, top0, null, by - top0, by);
      g(G.b, midX, B.bottom - H.top, null, S.top - B.bottom, S.top - B.bottom);
      band.style.top = by + "px"; band.style.height = B.height + "px";
      // ruler numbers
      if (!vr.dataset.n || +vr.dataset.n !== Math.ceil(H.height / 100)) {
        vr.querySelectorAll("span").forEach(function (s) { s.remove(); });
        for (var y = 0; y < H.height; y += 100) { var s = el("span", null, String(y)); s.style.top = (y + 4) + "px"; vr.appendChild(s); }
        vr.dataset.n = Math.ceil(H.height / 100);
      }
      var hl = document.querySelector(".topbar .ruler .hl");
      if (hl) { hl.style.left = B.left + "px"; hl.style.width = B.width + "px"; }
      if (sizeTag) sizeTag.textContent = "Inter Tight · " + Math.round(parseFloat(getComputedStyle(h1).fontSize)) + " / 90%";
      // panels next to the statement
      var pTop = B.bottom - heroIn.getBoundingClientRect().top + 44;
      // panels symmetric around the centre column
      var HI = heroIn.getBoundingClientRect(), cx = HI.width / 2;
      var colHalf = Math.max(S.width, tb.offsetWidth) / 2 + 56;
      var side = Math.max(0, Math.min(cx - colHalf - lay.offsetWidth, HI.width * 0.12));
      lay.style.left = side + "px"; lay.style.top = pTop + "px";
      des.style.right = side + "px"; des.style.top = pTop + "px";
      // keep the game below the panels
      if (mz) {
        var panelsBottom = Math.max(lay.offsetTop + lay.offsetHeight, des.offsetTop + des.offsetHeight);
        var mt = parseFloat(getComputedStyle(mz).marginTop) || 0;
        var need = panelsBottom + 48 - mz.offsetTop;
        if (need > 0) mz.style.marginTop = (mt + need) + "px";
      }
      show(current, false);
    }
    var raf;
    function relayout() { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); }
    window.addEventListener("resize", relayout);
    window.addEventListener("scroll", function () { hov.classList.remove("on"); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(box);
    layout();
    setTimeout(function () { layout(); hero.classList.add("cv-ready"); }, 120);
  }


  /* ---------- capa editorial: card de cases ---------- */
  var CV2 = [
    { k: "socio-torcedor", t: "App de sócio-torcedor", y: "12 mil+ torcedores", img: "covers/socio.webp" },
    { k: "checkout", t: "Redesign do PicPay", y: "Conceito", img: "covers/picpay.webp" },
    { k: "design-system", t: "Design System", y: "6+ produtos", img: "covers/ds.webp" },
    { k: "sistema-de-contas", t: "Sistema de Contas", y: "3 países", img: "covers/contas.webp" }
  ];
  function initCover2() {
    var hero = document.querySelector(".hero"), heroIn = hero && hero.querySelector(".hero-in");
    if (!heroIn || hero.dataset.cv) return;
    hero.dataset.cv = "1";
    var root = BASE.replace(/cover\/$/, "");
    // titulos em duas cores: pontuacao vai junto da palavra preta
    document.querySelectorAll(".sec-title .shine, .contact h2 .shine").forEach(function (sp) {
      var n = sp.nextSibling;
      if (n && n.nodeType === 3 && /^[.?!]$/.test(n.nodeValue.trim())) { sp.textContent += n.nodeValue.trim(); n.nodeValue = ""; }
    });
    var tt = document.querySelector("#trabalhos .sec-title");
    if (tt && !tt.querySelector(".shine")) tt.innerHTML = 'Trabalhos <span class="shine">selecionados</span>';
    // cases em cards com foto
    var first = document.querySelector("#case-checkout");
    var list = first && first.parentNode;
    if (list && !list.classList.contains("cv2-cases")) {
      list.classList.add("cv2-cases");
      list.querySelectorAll(".case-row").forEach(function (art) {
        var k = art.id.replace("case-", ""), c = CASES[k]; if (!c) return;
        var btn = art.querySelector("a.btn");
        var sh = el("a", "cv2-shot", '<img alt="" loading="lazy" src="' + BASE + c.home + IMGV + '">');
        sh.href = btn ? btn.getAttribute("href") : "#"; sh.tabIndex = -1; sh.setAttribute("aria-hidden", "true");
        art.insertBefore(sh, art.firstChild);
      });
    }
  }

  // keyboard shortcuts for tools
  window.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !document.querySelector(".cv-tools")) return;
    var a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(a.tagName) || a.isContentEditable)) return;
    var map = { v: "move", f: "frame", p: "pen", t: "text", c: "comment", h: "hand" };
    var t = map[e.key.toLowerCase()]; if (t) setTool(t);
  });


  /* ---------- sócio-torcedor: redesign 2026 + previous version ---------- */
  var ST_GROUPS = [
    { id: "redesign", tag: "Redesign 2026", title: "O app novo", desc: "Topo escuro com o brilho da cor do clube, números grandes, atalhos de um toque e as notícias do clube numa folha branca.", cls: "",
      items: [
        { f: "v2/boas-vindas", t: "Boas-vindas", d: "Marca do clube em destaque e entrada direta para quem já é sócio" },
        { f: "v2/login", t: "Login", d: "CPF ou CNPJ, Face ID, recuperar senha e criar conta" },
        { f: "v2/inicio", t: "Início", d: "Jogo do dia, pendências, acesso rápido em carrossel e notícias do clube" },
        { f: "v2/carteirinha", t: "Carteirinha", d: "Cartão do sócio com CPF, plano, setor, fileira, cadeira e QR de entrada" },
        { f: "v2/mensalidades", t: "Mensalidades", d: "Próxima fatura, em aberto/pagas, filtros e ID de cada fatura" },
        { f: "v2/pix", t: "Pagamento via Pix", d: "QR, copia e cola, prazo, passo a passo e liberação na hora" }
      ] },
    { id: "temas", tag: "Modular", title: "Um app, vários clubes", desc: "As cores vêm de variáveis com um modo por clube. Trocar o modo muda a tela inteira sem redesenhar nada.", cls: "small",
      items: [
        { f: "v2/inicio", t: "Roxo", d: "Cavaleiros FC" },
        { f: "v2/tema-azul", t: "Azul", d: "Maré FC" },
        { f: "v2/tema-vermelho", t: "Vermelho", d: "Alvorada EC" },
        { f: "v2/tema-verde", t: "Verde", d: "Verdão SC" }
      ] },
    { id: "antes", tag: "Antes", title: "A versão anterior", desc: "As telas que serviram de base para o redesign.", cls: "small muted",
      items: [
        { f: "home", t: "Tela inicial", d: "" }, { f: "carteirinha", t: "Carteirinha", d: "" }, { f: "mensalidades", t: "Mensalidades", d: "" }, { f: "pix", t: "Pix", d: "" }, { f: "login", t: "Login", d: "" }
      ] }
  ];
  var CT_GROUPS = [
    { id: "redesign", tag: "Redesign 2026", title: "O app novo", desc: "Fundo escuro, saldo em destaque com brilho da cor da marca, saque a um toque e cada movimentação com ícone, cor e texto próprios.", cls: "",
      items: [
        { f: "v2/login", t: "Login", d: "CPF ou documento, senha, recuperar acesso e abrir conta" },
        { f: "v2/inicio", t: "Início", d: "Saldo total, disponível, agendado, a receber e o extrato do dia" },
        { f: "v2/ocultos", t: "Valores ocultos", d: "Um toque no olho esconde todos os valores da tela" },
        { f: "v2/saque", t: "Solicitar saque", d: "Valor, atalhos, limite diário e saldo agendado com juros" },
        { f: "v2/transferencia", t: "Para onde enviar", d: "Pix ou conta bancária, com contas salvas" },
        { f: "v2/resumo", t: "Resumo do saque", d: "Valor final, juros, favorecido e prazo antes de confirmar" },
        { f: "v2/sucesso", t: "Sucesso", d: "Protocolo, prazo e comprovante para compartilhar" },
        { f: "v2/detalhe", t: "Detalhe da movimentação", d: "Linha do tempo, conta de destino e comprovante" },
        { f: "v2/usuarios", t: "Usuários", d: "Quem tem acesso e com qual permissão" },
        { f: "v2/perfil", t: "Perfil e empresas", d: "Troca de empresa, referências passadas e sair" }
      ] },
    { id: "estados", tag: "Linguagem visual", title: "Um estado, uma cor, um ícone", desc: "Entrada, saída, pendente e agendado nunca dependem só da cor: cada estado tem ícone e texto próprios.", cls: "states", image: "v2/estados" },
    { id: "temas", tag: "Modular", title: "Uma conta, várias marcas", desc: "As cores vêm de variáveis com um modo por marca. Trocar o modo muda o app inteiro.", cls: "small",
      items: [ { f: "v2/inicio", t: "Laranja", d: "Padrão" }, { f: "v2/tema-azul", t: "Azul", d: "" }, { f: "v2/tema-roxo", t: "Roxo", d: "" }, { f: "v2/tema-verde", t: "Verde", d: "" } ] },
    { id: "antes", tag: "Antes", title: "A versão anterior", desc: "As telas que serviram de base para o redesign.", cls: "small muted",
      items: [ { f: "v1/login", t: "Login", d: "" }, { f: "v1/inicio", t: "Aba principal", d: "" }, { f: "v1/saldo-agendado", t: "Saldo agendado", d: "" }, { f: "v1/saque", t: "Solicitar saque", d: "" }, { f: "v1/resumo", t: "Resumo", d: "" }, { f: "v1/pix", t: "Pix", d: "" }, { f: "v1/referencia", t: "Referência do valor", d: "" }, { f: "v1/usuarios", t: "Usuários", d: "" }, { f: "v1/menu", t: "Menu lateral", d: "" } ] }
  ];
  var PP_GROUPS = [
    { id: "dia", tag: "Redesign", title: "O dia a dia", desc: "Saldo fixo no topo, atalhos a um toque e só três abas. Cada tela responde uma pergunta.", cls: "",
      items: [
        { f: "inicio", t: "Início", d: "Saldo, atalhos de Pix, cartão e cofrinhos sem carrossel" },
        { f: "cartao", t: "Cartão", d: "Fatura grande, limite explicado e ações do cartão juntas" },
        { f: "extrato", t: "Extrato", d: "Filtros simples, valores à direita e entrada em verde" },
        { f: "detalhe", t: "Detalhe da compra", d: "Abre por cima do extrato, com as ações no fim" },
        { f: "notificacoes", t: "Notificações", d: "Tudo num lugar só, com ação direta no alerta de acesso" },
        { f: "voce", t: "Você", d: "Dados, chaves Pix, limites e segurança em grupos" }
      ] },
    { id: "pix", tag: "Fluxo", title: "Enviar um Pix", desc: "Cinco passos com o próximo botão sempre no mesmo lugar e revisão antes de enviar.", cls: "",
      items: [
        { f: "pix-area", t: "Área Pix", d: "Busca e contatos recentes" },
        { f: "pix-valor", t: "Valor", d: "Teclado grande e saldo disponível" },
        { f: "pix-revisar", t: "Revisar", d: "Dados do destino e forma de pagamento" },
        { f: "pix-senha", t: "Senha", d: "Confirmação com 4 dígitos" },
        { f: "pix-enviado", t: "Pix enviado", d: "Comprovante para compartilhar ou salvar" }
      ] },
    { id: "dinheiro", tag: "Cartão e dinheiro guardado", title: "Fatura, limite e o resto", desc: "As telas que hoje ficam escondidas em menus, no mesmo sistema visual.", cls: "",
      items: [
        { f: "faturas", t: "Faturas", d: "Mês a mês, com cada compra e parcela" },
        { f: "limite", t: "Ajustar limite", d: "Quanto usa, quanto sobra, antes de salvar" },
        { f: "cartoes", t: "Meus cartões", d: "Físico, virtual e de outros bancos" },
        { f: "assinaturas", t: "Assinaturas", d: "Total por mês e cartão de cada uma" },
        { f: "cofrinhos", t: "Cofrinhos", d: "Metas com barra de progresso" }
      ] }
  ];
  var DS_GROUPS = [
    { id: "fundamentos", tag: "Fundamentos", title: "A base de tudo", desc: "Tipografia Mulish com escala definida, paleta com estados de cada cor, ícones e ilustrações com regra de uso.", boards: [
      { f: "tipografia", t: "Tipografia", d: "Pesos, escala de h1 a label e uso de cada estilo" },
      { f: "cores", t: "Cores", d: "Primária, estados de hover e pressed, feedback e variações" },
      { f: "icones", t: "Ícones", d: "Biblioteca única, bandeiras, bandeiras de cartão e classificação etária" },
      { f: "ilustracoes", t: "Ilustrações", d: "Estilo único para estados vazios, erro 404 e onboarding" } ] },
    { id: "componentes", tag: "Componentes", title: "Cada estado documentado", desc: "Rest, hover, active, inativo, foco e erro em todos os componentes, com medidas, anatomia e quando usar.", boards: [
      { f: "botoes", t: "Botões", d: "8 tipos com 5 estados, botão com ícone e botão x link" },
      { f: "inputs", t: "Inputs", d: "Texto, select, data, horário, upload e calendário" },
      { f: "links", t: "Links", d: "Estados, ícone à direita ou à esquerda e acessibilidade" },
      { f: "textarea", t: "TextArea", d: "Contador de caracteres e estado de erro" },
      { f: "checkbox", t: "Checkbox", d: "Anatomia, medidas e quando usar no lugar do radio" },
      { f: "radio", t: "Radio button", d: "Grupo, rótulo e mensagem de erro" },
      { f: "tag", t: "Tag", d: "Tag de filtro, tag de status e variações de cor" } ] },
    { id: "padroes", tag: "Padrões", title: "Componentes em contexto", desc: "Como as peças se juntam na tela: navegação, feedback, diálogos, carregamento e dados.", boards: [
      { f: "breadcrumb", t: "Breadcrumb", d: "Anatomia, espaçamento de 16 px e versão mobile" },
      { f: "notificacao", t: "Notificação", d: "Erro, alerta e informação, empilhadas por ordem" },
      { f: "modal", t: "Modal", d: "Grande, média e pequena, e quando usar cada uma" },
      { f: "carregamento", t: "Carregamento", d: "Tela cheia e botão em processamento" },
      { f: "tabela", t: "Tabela", d: "Paginação web e mobile, legenda e estado vazio" } ] }
  ];
  var CASES = {
    "design-system": { groups: DS_GROUPS, base: "ds/", h2: "O sistema por dentro", note: "Role dentro de cada quadro para ver a documentação inteira. Feito sozinha no Figma: 16 seções, dos fundamentos aos padrões de tela.", home: "covers/ds.webp" },
    "checkout": { groups: PP_GROUPS, base: "picpay/", h2: "As 16 telas do redesign", note: "Projeto pessoal e conceitual, sem relação oficial com o PicPay. Arquivo no Figma com os fluxos completos.", home: "covers/picpay.webp", figma: "https://www.figma.com/design/epAFhhe9epKPZTxqcb6T27" },
    "socio-torcedor": { groups: ST_GROUPS, base: "socio/", h2: "Do app antigo ao redesign 2026", note: "Passe o mouse ou toque nas telas longas para rolar. Arquivos no Figma: redesign com variáveis, componentes e 4 temas.", home: "covers/socio.webp" },
    "sistema-de-contas": { groups: CT_GROUPS, base: "contas/", h2: "Do sistema antigo ao redesign 2026", note: "Passe o mouse ou toque nas telas longas para rolar. Arquivo no Figma com variáveis, componentes e 4 temas de marca.", home: "covers/contas.webp" }
  };
  var IMGV = "?v=37";
  function buildGallery(cfg) {
    var shots = document.querySelector("#telas .shots");
    if (!shots || shots.dataset.st) return;
    shots.dataset.st = "1"; shots.style.display = "none";
    var h2 = document.querySelector("#telas h2"); if (h2) h2.textContent = cfg.h2;
    var wrap = el("div", "st-wrap");
    wrap.innerHTML = cfg.groups.map(function (g) {
      var head = '<div class="st-head"><span class="st-tag">' + g.tag + '</span><h3>' + g.title + "</h3><p>" + g.desc + "</p></div>";
      if (g.boards) return '<div class="st-group" id="st-' + g.id + '">' + head + '<div class="st-boards">' + g.boards.map(function (s) {
        return '<figure class="st-board"><div class="frame-label"><span><b>▣</b> ' + s.t + '</span><span class="dim">1156 px</span></div><div class="st-board-view" tabindex="0"><img loading="lazy" src="' + BASE + cfg.base + s.f + '.webp' + IMGV + '" alt="Design System: ' + s.t + '"></div>' + (s.d ? "<figcaption>" + s.d + "</figcaption>" : "") + "</figure>";
      }).join("") + "</div></div>";
      if (g.image) return '<div class="st-group ' + g.cls + '" id="st-' + g.id + '">' + head + '<figure class="st-states"><img loading="lazy" src="' + BASE + cfg.base + g.image + '.webp' + IMGV + '" alt="' + g.title + '"><figcaption><span><i style="background:#34D27A"></i>Entrada</span><span><i style="background:#FF5A5A"></i>Saída</span><span><i style="background:#F5A524"></i>Pendente</span><span><i style="background:#60A5FA"></i>Agendado</span></figcaption></figure></div>';
      return '<div class="st-group ' + g.cls + '" id="st-' + g.id + '">' + head + '<div class="st-gallery">' +
        g.items.map(function (s) {
          return '<figure class="st-item"><div class="frame-label"><span><b>▣</b> ' + s.t + '</span><span class="dim">393 × 852</span></div>' +
            '<div class="st-phone"><div class="st-screen"><img loading="lazy" src="' + BASE + cfg.base + s.f + '.webp' + IMGV + '" alt="' + g.title + ": " + s.t + '"></div></div>' +
            (s.d ? "<figcaption>" + s.d + "</figcaption>" : "") + "</figure>";
        }).join("") + "</div></div>";
    }).join("") + '<p class="st-note">' + cfg.note + "</p>";
    shots.parentNode.insertBefore(wrap, shots.nextSibling);
    var rv = shots.closest(".reveal"); if (rv) rv.classList.add("in");
    wrap.querySelectorAll(".st-gallery").forEach(function (g) { var h = el("p", "st-swipe mono"); h.textContent = "Deslize para ver mais →"; g.parentNode.insertBefore(h, g.nextSibling); });
    wrap.querySelectorAll(".st-board").forEach(function (f) {
      var bt = el("button", "st-board-more"); bt.type = "button"; bt.textContent = "Ver inteiro ↓";
      bt.addEventListener("click", function () { var o = f.classList.toggle("open"); bt.textContent = o ? "Recolher ↑" : "Ver inteiro ↓"; if (!o) f.scrollIntoView({ block: "start", behavior: "smooth" }); });
      f.querySelector(".st-board-view").after(bt);
      var bim = f.querySelector("img"), fit = function () { var v = f.querySelector(".st-board-view"); f.classList.toggle("short", bim.offsetHeight > 0 && bim.offsetHeight + 24 < 420); };
      if (bim.complete) fit(); else bim.addEventListener("load", fit); window.addEventListener("resize", fit);
    });
    wrap.addEventListener("click", function (e) { var ph = e.target.closest(".st-phone.long"); if (ph && matchMedia("(hover:none)").matches) ph.classList.toggle("play"); });
    if (cfg.figma) {
      var fb = function () { var x = el("a", "btn dark glow-btn st-figma"); x.href = cfg.figma; x.target = "_blank"; x.rel = "noopener"; x.innerHTML = 'Ver no Figma <span aria-hidden="true">↗</span>'; return x; };
      var chips = document.querySelector(".c-tag ~ .chips");
      if (chips && !document.querySelector(".st-figma-hero")) { var h = fb(); h.classList.add("st-figma-hero"); chips.parentNode.insertBefore(h, chips.nextSibling); }
      if (h2) h2.parentNode.insertBefore(fb(), h2.nextSibling);
    }
    wrap.querySelectorAll(".st-phone").forEach(function (ph) {
      var img = ph.querySelector("img");
      function measure() { var d = img.offsetHeight - ph.querySelector(".st-screen").offsetHeight; ph.style.setProperty("--shift", Math.max(0, d) + "px"); ph.classList.toggle("long", d > 8); }
      if (img.complete) measure(); img.addEventListener("load", measure); window.addEventListener("resize", measure);
    });
  }
  function frameLabel() {
    if (document.body.classList.contains("home2")) return;
    var d = document.querySelector(".hero .frame-label .dim");
    if (!d) return;
    var w = window.innerWidth, t = w < 760 ? "· Mobile " + w + " × " + window.innerHeight : "· Desktop 1440 × 900";
    if (d.textContent !== t) d.textContent = t;
  }
  window.addEventListener("resize", frameLabel);
  function mobileBar() {
    if (document.querySelector(".m-cta")) return;
    var root = BASE.replace(/cover\/$/, "");
    var bar = el("nav", "m-cta"); bar.setAttribute("aria-label", "Contato rápido");
    bar.innerHTML = '<a class="m-mail" href="mailto:laysatb@gmail.com?subject=' + encodeURIComponent("Oportunidade de Product Designer") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>Enviar e-mail</a>' +
      '<a class="m-cv" href="' + root + 'cv/CV_Laysa_Santiago.pdf" download="CV_Laysa_Santiago.pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>Baixar CV</a>';
    document.body.appendChild(bar);
    var ct = document.getElementById("contato");
    if (ct && "IntersectionObserver" in window) new IntersectionObserver(function (es) { bar.classList.toggle("hide", es[0].isIntersecting); }, { threshold: 0.25 }).observe(ct);
  }
  function initSocio() {
    frameLabel();
    mobileBar();
    for (var k in CASES) {
      if (location.pathname.indexOf("/cases/" + k) !== -1) buildGallery(CASES[k]);
      var l4 = document.querySelector("#case-" + k + " .layer.l4");
      if (l4 && !l4.dataset.st) { l4.dataset.st = "1"; var im = el("img", "st-mini"); im.alt = ""; im.src = BASE + CASES[k].home + IMGV; l4.appendChild(im); }
    }
  }


  /* ---------- cases: menu lateral igual ao da home ---------- */
  function caseShell() {
    if (!document.querySelector(".c-hero") || document.querySelector(".side")) return;
    var root = BASE.replace(/cover\/$/, "");
    if (!document.getElementById("cv-fonts")) { var f = el("link"); f.id = "cv-fonts"; f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Caveat:wght@600&display=swap"; document.head.appendChild(f); }
    var secs = [].slice.call(document.querySelectorAll(".layers-panel a"));
    var side = el("aside", "side");
    side.innerHTML = '<a class="sig" href="' + root + '" aria-label="Laysa Santiago, início">Laysa<br>Santiago</a>' +
      '<nav class="menu" aria-label="Nesta página"><a class="home-l" href="' + root + '#trabalhos">← Todos os trabalhos</a>' +
      secs.map(function (a) { return '<a href="' + a.getAttribute("href") + '">' + a.textContent + "</a>"; }).join("") + "</nav>" +
      '<div class="links"><a href="https://www.linkedin.com/in/laysa-santiago-alfredo" target="_blank" rel="noopener"><i>↗</i>LinkedIn</a><a href="' + root + 'cv/CV_Laysa_Santiago.pdf" target="_blank" rel="noopener"><i>↓</i>Currículo</a><a href="mailto:laysatb@gmail.com"><i>↗</i>E-mail</a><a href="https://github.com/laysasanha" target="_blank" rel="noopener"><i>↗</i>GitHub</a></div>';
    document.body.insertBefore(side, document.body.firstChild);
    var links = [].slice.call(side.querySelectorAll(".menu a:not(.home-l)"));
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    links.forEach(function (a) { var t = document.querySelector(a.getAttribute("href")); if (t) io.observe(t); });
  }

  function loadGame() {
    if (!document.querySelector(".hero .maze")) return;
    if (window.PixelHunt) return window.PixelHunt.init();
    if (document.getElementById("ph-js")) return;
    var sc = el("script"); sc.id = "ph-js"; sc.src = BASE + "game.js" + VER; document.body.appendChild(sc);
  }
  whenReady(function () {
    initCursor();
    initCover2();
    caseShell();
    loadGame();
    initSocio();
    // client-side navigation re-renders the hero: re-init when needed
    new MutationObserver(function () {
      var h = document.querySelector(".hero");
      if (h && !h.dataset.cv) initCover2();
      caseShell();
      var m = document.querySelector(".hero .maze");
      if (m && !m.dataset.ph) loadGame();
      var sh = document.querySelector("#telas .shots, #case-socio-torcedor .layer.l4, #case-sistema-de-contas .layer.l4, #case-checkout .layer.l4, #case-design-system .layer.l4");
      if (sh) initSocio();
    }).observe(document.body, { childList: true, subtree: true });
    fine.addEventListener && fine.addEventListener("change", initCursor);
  });
})();
