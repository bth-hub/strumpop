// A click, and what to play on it. Nothing is recorded, listened to or sent anywhere. The best tempo is kept in this browser only.
(() => {
  const drills = {
    "G and D": { items: ["G", "D"], hold: 4, from: 60 }, "Em and Am": { items: ["Em", "Am"], hold: 4, from: 50 }, "C and G": { items: ["C", "G"], hold: 4, from: 50 },
    "Am and F": { items: ["Am", "F"], hold: 4, from: 50 }, "G, D, Em, C": { items: ["G", "D", "Em", "C"], hold: 4, from: 60 },
    "Spider: 1 2 3 4": { items: ["1", "2", "3", "4"], hold: 1, from: 60, step: "Finger" },
    "Bends: play, then bend": { items: ["Play the note", "Bend to it", "Hold it", "Rest"], hold: 2, from: 60, small: true },
  };
  const dare = window.dare;      // a friend's challenge, already checked by its own page
  if (dare) drills[dare.name] = { ...dare, from: Math.max(40, Math.round((dare.bpm * .7) / 5) * 5) };
  const box = document.querySelector(".trainer"); if (!box) return;
  box.innerHTML = `<label for="drill">What to practice</label><select id="drill">${Object.keys(drills).map(k => `<option>${k}</option>`).join("")}</select>
    <div class="now"><b id="now"></b><span id="next"></span><div class="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
    <div class="row"><button id="down" aria-label="5 slower">&minus;5</button><div class="bpm" id="bpm"></div><button id="up" aria-label="5 faster">+5</button></div>
    <div class="row"><button class="go" id="go">Start</button><button id="clean">That was clean</button></div><p class="say" id="say" aria-live="polite"></p>`;
  const $ = id => document.getElementById(id), dots = [...box.querySelectorAll(".beats i")];
  let name = dare ? dare.name : box.dataset.drill || "G and D", bpm = 60, ctx, timer, at = 0, due = 0;
  const key = () => "clean " + name, kept = () => { try { return +localStorage.getItem(key()) || 0 } catch { return 0 } };
  const keep = n => { try { localStorage.setItem(key(), n) } catch {} };
  const d = () => drills[name], item = b => { const all = d().items; return all[Math.floor(b / d().hold) % all.length] };
  function show(b) {       // b is below zero while it counts in
    const big = $("now"); big.style.fontSize = b >= 0 && d().small || b === null && d().small ? "2.6rem" : "";
    big.textContent = b === null ? item(0) : b < 0 ? b + 5 : item(b);
    const n = b === null || b < 0 ? item(0) : item((Math.floor(b / d().hold) + 1) * d().hold);
    $("next").textContent = b === null ? "Four clicks count you in" : b < 0 ? "Get ready" : (d().step ? "Next finger: " : "Next: ") + n;
    dots.forEach((x, i) => x.classList.toggle("on", b !== null && ((b % 4) + 4) % 4 === i));
  }
  function paint() { $("bpm").textContent = bpm + " bpm"; $("down").disabled = bpm <= 40; $("up").disabled = bpm >= 200 }
  function click(t) {      // a short, low wooden knock
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(190, t + .05);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .1);
  }
  function tick() {
    while (due < ctx.currentTime + .15) { const b = at, wait = (due - ctx.currentTime) * 1000, mine = timer; click(due); setTimeout(() => { if (timer && timer === mine) show(b) }, Math.max(0, wait)); at++; due += 60 / bpm }
  }
  function stop() { clearInterval(timer); timer = null; $("go").textContent = "Start"; show(null) }
  function start() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
    at = -4; due = ctx.currentTime + .25; $("go").textContent = "Stop"; $("say").textContent = ""; timer = setInterval(tick, 40);
  }
  function pick(n) { stop(); name = n; bpm = kept() ? Math.min(200, kept() + 5) : d().from; $("say").textContent = kept() ? `Your best here is ${kept()}. Try ${bpm}?` : ""; paint(); show(null) }
  $("drill").value = name; $("drill").onchange = e => pick(e.target.value);
  $("go").onclick = () => timer ? stop() : start();
  $("down").onclick = () => { stop(); bpm = Math.max(40, bpm - 5); paint() }; $("up").onclick = () => { stop(); bpm = Math.min(200, bpm + 5); paint() };
  $("clean").onclick = () => { const was = bpm; if (was > kept()) keep(was); stop(); bpm = Math.min(200, was + 5); paint(); $("say").textContent = dare && name === dare.name && was >= dare.bpm ? `That's ${dare.bpm}. You got there.` : `${was} is clean. Shake out your hand, then try ${bpm}.` };
  document.addEventListener("visibilitychange", () => { if (document.hidden && timer) stop() });
  pick(name);
})();
