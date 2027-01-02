// Reads the challenge out of the address. Links come from anybody, so only known drills and plain chord names get through, and nothing is put in the page as HTML.
(() => {
  const q = new URLSearchParams(location.search), d = q.get("d") || "", at = Number(q.get("at")), n = Number(q.get("n") || 1);
  const skills = { spider: ["Fingers 1 2 3 4", ["1", "2", "3", "4"]], "bend.half": ["Bends, half step"], "bend.whole": ["Bends, full step"], "bend.big": ["Bends, one and a half steps"], "bend.two": ["Bends, two full steps"], "bend.release": ["Bends, bend and release"] };
  const titles = {"alternate": "Alternate picking", "skipping": "String skipping", "economy": "Economy picking", "tremolo": "Tremolo picking", "sweep": "Sweep picking", "hybrid": "Hybrid picking", "fingers": "Fingerpicking", "hammer": "Hammer-ons", "pull": "Pull-offs", "legato": "Legato", "trill": "Trills", "tapping": "Tapping", "octaves": "Octaves", "mute": "Palm muting", "bend": "Bends", "vibrato": "Vibrato", "slide": "Slides", "harmonics": "Harmonics"};
  const chords = d.split("-"), good = chords.length >= 2 && chords.length <= 4 && chords.every(c => /^[A-G][♯♭#b]?[A-Za-z0-9♯♭#+°]{0,6}$/.test(c));
  if (!Number.isInteger(at) || at < 40 || at > 400 || ![1, 2, 3, 4].includes(n) || !(good || /^[a-z]+(\.[a-z0-9]+)?$/.test(d))) return;
  const kind = d.split(".")[0], known = Object.hasOwn(skills, d) ? skills[d] : Object.hasOwn(titles, kind) ? [titles[kind]] : null, name = good ? (chords.length === 2 ? chords.join(" to ") : chords.join(", ")) : known ? known[0] : null;
  const $ = id => document.getElementById(id);
  $("open").href = "strumpop://challenge?" + new URLSearchParams(n > 1 ? { d, at, n } : { d, at });
  $("what").textContent = name ? `${name} at ${at}` : `Can you get to ${at}?`;
  $("line").textContent = `Your friend was clean at ${at} bpm. Can you beat it?`;
  if (at > 200) return;      // faster than the click here goes
  if (good) window.dare = { name, items: chords, hold: 4, bpm: at };
  else if (known && known[1] && n !== 3) {      // as many notes on a click as the app asks for
    window.dare = { name, items: n === 4 ? ["1 2 3 4"] : n === 2 ? ["1 2", "3 4"] : known[1], hold: 1, step: "Finger", bpm: at };
    if (n > 1) $("line").textContent += ` ${n === 2 ? "Two" : "Four"} notes on each click.`;
  }
  else if (d.startsWith("bend.")) window.dare = { name: name || "Bends", items: ["Play the note", "Bend to it", "Hold it", "Rest"], hold: 2, small: true, bpm: at };
})();
