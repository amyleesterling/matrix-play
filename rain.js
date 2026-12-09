// MATRIX rain: real Drosophila cell type names, falling one letter at a time,
// plus the one-time MATRIX title decode. Shared by every dark MATRIX page.
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Real FlyWire / Drosophila cell type names. Every string in the rain is one
  // of these, written top to bottom.
  var TYPES = [
    "L1","L2","L3","L4","L5","R7","R8","Mi1","Mi4","Mi9","Mi15","Tm1","Tm2","Tm3","Tm4","Tm9","Tm20",
    "T1","T2","T2a","T3","T4a","T4b","T4c","T4d","T5a","T5b","T5c","T5d","C2","C3","Dm8","Dm9","Dm12",
    "Lawf1","Lawf2","Pm1","TmY5a","Y3","LC4","LC6","LC9","LC10a","LC11","LC12","LC16","LPLC1","LPLC2",
    "LLPC1","VS","HS","H2","CT1","Am1","EPG","PEN_a","PEN_b","PEG","ER4m","Delta7","hDeltaB","vDeltaA_a",
    "PFL1","PFL2","PFL3","PFNa","FC2A","FB4M","KCg-m","KCab","KCapbp-m","MBON01","MBON11","PAM01",
    "PPL101","APL","DPM","ORN_DA1","DA1_lPN","DM6_adPN","VA1v_vPN","DNa01","DNa02","DNb05","DNp01",
    "DNg11","MDN","oviDN","aSP-g","pC1a","P1","AOTU019","LHPV6a1","SAD093","EL","ER2_c","Giant fiber"
  ];

  // ---- the rain ------------------------------------------------------------
  var cv = document.getElementById("rain"), ctx = cv.getContext("2d");
  var CELL = 18, cols, rows, W, H, dpr;
  var ch, born, colBright, drops;
  function pick() { return TYPES[(Math.random() * TYPES.length) | 0]; }
  function newDrop(c, startAbove) {
    return { c: c, row: startAbove ? -((Math.random() * rows) | 0) : ((Math.random() * rows) | 0) - rows / 2,
      word: pick(), i: 0, gap: 0, speed: 4 + Math.random() * 9, acc: 0 };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL) + 1;
    ch = new Array(cols * rows); born = new Float64Array(cols * rows).fill(-1e9);
    colBright = new Float32Array(cols); drops = [];
    for (var c = 0; c < cols; c++) {
      colBright[c] = 0.3 + Math.random() * 0.7;
      // two or three streams per column, scattered down the screen from the
      // start so the page opens already raining
      var n = 1 + (Math.random() < 0.6 ? 1 : 0);
      for (var j = 0; j < n; j++) drops.push(newDrop(c, false));
    }
  }
  var FADE = 4800; // ms a letter takes to go dark
  function step(d, t) {
    // write the next letter of the word, or count down the gap between words
    if (d.gap > 0) { d.gap--; d.row++; return; }
    if (d.row >= 0 && d.row < rows) { var k = d.c * rows + d.row; ch[k] = d.word[d.i]; born[k] = t; }
    d.row++; d.i++;
    if (d.i >= d.word.length) { d.word = pick(); d.i = 0; d.gap = 1 + ((Math.random() * 4) | 0); }
    if (d.row > rows + 2) { var n = newDrop(d.c, true); d.row = n.row; d.speed = n.speed; d.word = n.word; d.i = 0; d.gap = 0; }
  }
  function draw(t) {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    ctx.font = "600 15px " + getComputedStyle(document.body).getPropertyValue("--mono");
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (var c = 0; c < cols; c++) {
      var x = c * CELL + CELL / 2, b = colBright[c];
      for (var r = 0; r < rows; r++) {
        var k = c * rows + r, age = t - born[k];
        if (age > FADE || age < 0) continue;
        var f = 1 - age / FADE, a = Math.pow(f, 1.6) * b;
        if (age < 90) { ctx.fillStyle = "rgba(225,255,235," + Math.min(1, b + .25) + ")"; ctx.shadowColor = "rgba(120,255,165,.9)"; ctx.shadowBlur = 10; }
        else { ctx.fillStyle = "rgba(40,255,120," + a.toFixed(3) + ")"; ctx.shadowBlur = 0; }
        ctx.fillText(ch[k], x, r * CELL + CELL / 2);
      }
    }
    ctx.shadowBlur = 0;
  }
  var last = 0, running = true;
  function frame(t) {
    if (!running) return;
    var dt = Math.min(100, t - (last || t)); last = t;
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i]; d.acc += dt * d.speed / 1000;
      while (d.acc >= 1) { d.acc -= 1; step(d, t); }
    }
    draw(t);
    requestAnimationFrame(frame);
  }
  size();
  addEventListener("resize", function () { size(); still(reduce ? 0 : performance.now()); });
  // reduced motion: one settled frame of rain, nothing falling
  // also used to pre-fill the screen, so the page opens mid-rain
  function still(t) {
    t = t || 10000;
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i], n = 10 + ((Math.random() * rows * 1.5) | 0);
      for (var s = 0; s < n; s++) step(d, t - (n - s) * (1000 / d.speed));
    }
    draw(t);
  }
  if (reduce) still(); else { still(performance.now()); requestAnimationFrame(frame); }
  document.addEventListener("visibilitychange", function () {
    if (reduce) return;
    if (document.hidden) running = false; else if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  });

  // ---- the title decodes once, from cell type letters into MATRIX ----------
  var pool = TYPES.join("").replace(/[^A-Za-z0-9]/g, "");
  var spans = document.querySelectorAll("h1 span");
  if (!reduce) {
    var t0 = performance.now();
    spans.forEach(function (s) { s.dataset.final = s.textContent; s.classList.add("scramble"); });
    (function tick(now) {
      var done = 0;
      spans.forEach(function (s, i) {
        if (now - t0 > 1900 + i * 320) { s.textContent = s.dataset.final; s.classList.remove("scramble"); done++; }
        else s.textContent = pool[(Math.random() * pool.length) | 0].toUpperCase();
      });
      if (done < spans.length) setTimeout(function () { tick(performance.now()); }, 120);
    })(t0);
  }

  window.mxRain = { stop: function () { running = false; }, reduce: reduce };
})();
