/* Maze-making tricks. Each shows ONE move, never a whole maze to copy. Add a trick by adding a row.
   art: inside a 200 x 120 picture. w = wall, p = a dotted way. go: the kitten's walk; says: [x, y, words] on that walk; under: [x0, x1] where a bridge hides it. */
(function () {
  const w = d => `<path d="${d}" fill="none" stroke="#3b3248" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const p = d => `<path d="${d}" fill="none" stroke="#e0604a" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#c8f0e0" stroke="#3b3248" stroke-width="3"/>`;
  const star = (x, y) => `<path d="M${x} ${y - 11}l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffe58f" stroke="#3b3248" stroke-width="2.5" stroke-linejoin="round"/>`;
  const arm = (turn, tag, inward) => { let d = ""; for (let j = 0; j <= 40; j++) { const i = inward ? 40 - j : j, r = 8 + i * 1.15, a = turn + i * .1; d += (j ? "L" : "M") + (100 + r * Math.cos(a) * 1.4).toFixed(1) + " " + (60 + r * Math.sin(a)).toFixed(1); } return tag(d); };
  window.FMZTricks = [
    { id: "way", go: "M22 24C80 0 60 70 110 50S120 110 60 100C100 128 170 110 178 88", says: [[178, 88, "Yes!"]], name: "Way first", do: "Draw the real way first, very lightly. Put the walls in after.", ask: "Can your way visit every corner of the page?",
      about: "Many maze makers start with the way through and add the wrong turns later.", art: p("M22 24C80 0 60 70 110 50S120 110 60 100M60 100C100 128 170 110 178 88") + dot(20, 26) + star(180, 82) },
    { id: "fib", go: "M20 60H162V88H128H162V60H84V20", says: [[128, 88, "Oops!"]], name: "The long fib", do: "Make a wrong way that goes on and on before it stops.", ask: "How far can you fool someone?",
      about: "Maze makers call this a false path. A long one is much sneakier than a short one.", art: w("M10 46H70V10M10 74H70V110M98 10V46H176V100H112V74H150") + w("M98 110V74") + p("M20 60H84V20M84 60H162V88H128") + dot(18, 60) },
    { id: "gate", go: "M50 92C22 88 22 32 50 32S82 84 52 90C72 84 78 61 102 61H152", says: [[50, 32, "Way out?"], [102, 61, "Aha!"]], name: "The one gate", do: "Make two big places. Join them with only one little gate.", ask: "What could hide the gate?",
      about: "Maze artist Christopher Berg thinks of a maze as areas joined by small openings. He calls them bottlenecks.", art: w("M96 50C88 8 16 8 14 60S88 112 96 72M96 50H108M96 72H108M108 50C116 8 184 8 186 60S116 112 108 72") + p("M50 60H154") },
    { id: "pool", go: arm(1.05, d => d, true) + arm(5.238, d => d.replace("M", "L")), says: [[108, 60, "Which one?"]], name: "The whirlpool", do: "Spin three or more roads into one middle.", ask: "Which road gets out?",
      about: "Christopher Berg uses these a lot. He calls one a vortex. In the middle, every road looks the same.", art: [0, 1, 2].map(k => arm(k * 2.094, w)).join("") + [0, 1, 2].map(k => arm(k * 2.094 + 1.05, p)).join("") },
    { id: "bridge", go: "M12 61H188", under: [66, 134], says: [[152, 61, "Ta-da!"]], name: "The bridge", do: "Let one road go over another road.", ask: "Where does the under road come out?",
      about: "A maze with bridges is called a weave maze, because its paths go over and under like cloth.", art: w("M8 46H74M8 76H74M126 46H192M126 76H192M76 8V112M124 8V112") + w("M66 38L76 46M66 84L76 76M134 38L124 46M134 84L124 76") + p("M100 12V108M16 61H66M136 61H186") },
    { id: "loop", go: "M14 60H44C60 14 140 14 156 60C140 106 60 106 44 60C60 14 140 14 156 60H186", says: [[150, 74, "Hmm…"], [44, 61, "Again?!"]], name: "Round and round", do: "Put an island in the road, so the cat can walk in a circle.", ask: "Will they notice they came back?",
      about: "Keeping one hand on the wall solves many mazes. An island with the finish inside can beat that trick.", art: w("M8 44H46C60 4 150 4 156 44H192M8 76H46C60 116 150 116 156 76H192") + w("M78 60C78 38 126 38 126 60S78 82 78 60Z") + p("M14 60H56C60 14 144 14 146 60S60 106 56 60") },
    { id: "back", go: "M100 58V22V60H41V76", says: [[100, 22, "Oops!"]], name: "Guard the finish", do: "Make wrong roads start at the finish too.", ask: "What if someone starts at the end?",
      about: "Lots of people solve a maze backwards. Wrong roads near the finish are for them.", art: w("M84 44V10M116 44V10M84 76V110M116 76V110M84 44H30V76M84 76H52M116 44H190M116 76H190M84 10H116") + p("M100 32V20M78 60H42M122 60H186M100 88V108") + star(100, 58) },
    { id: "shape", go: "M34 66Q60 92 82 72V42H118Q138 54 110 80", says: [[110, 80, "Tickly!"]], name: "Inside a thing", do: "Draw a big thing. Put the roads inside it.", ask: "What is the cat walking through?",
      about: "A fish, a cake, a robot, a shoe. If it has an inside, it can be a maze.", art: w("M18 60C46 8 116 8 146 54L186 22V98L146 66C116 112 46 112 18 60Z") + w("M70 24V60M96 96V56H124") + `<circle cx="46" cy="52" r="4" fill="#3b3248"/>` },
    { id: "mine", name: "Your own trick", do: "Invent one nobody has thought of.", ask: "What is it called?",
      about: "Write its name on the page. Then it is a real trick, and it is yours.", art: `<rect x="24" y="12" width="152" height="96" rx="14" fill="none" stroke="#3b3248" stroke-width="4" stroke-dasharray="10 9"/><text x="100" y="80" text-anchor="middle" font-size="58" font-family="Patrick Hand, cursive" fill="#3b3248">?</text>` }
  ];
  // Silly starting points. Felix decides everything else.
  const WHO = ["A sleepy snail", "A lost sock", "A very small dragon", "A bee with no map", "A runaway meatball", "A shy robot", "A penguin in a hurry", "Your teacher's left shoe", "A cloud", "A worm with a birthday"];
  const WHERE = ["inside a birthday cake", "in a whale's tummy", "up a giant's nose", "under the bathtub", "in a castle made of cheese", "through a volcano", "in somebody's hair", "on a pizza", "inside a clock", "in a city for ants"];
  const any = a => a[Math.floor(Math.random() * a.length)];
  window.FMZIdea = () => any(WHO) + " is stuck " + any(WHERE) + ".";
  window.FMZTrickArt = t => `<svg viewBox="0 0 200 120" role="img" aria-label="${t.name}">${t.art}</svg>`;

  // Act a trick out: the kitten walks it twice, then waits for play. Returns a stop function.
  window.FMZAct = function (box, t, done) {
    box.innerHTML = `<svg viewBox="0 0 200 120" role="img" aria-label="${t.name}">${t.art}<g class="prints"></g>${t.go ? `<g class="kit"><g transform="scale(.27) translate(-50 -58)">${FMZArt.cat(0)}</g></g><g class="says" visibility="hidden"><rect rx="8" height="17" fill="#fff" stroke="#3b3248" stroke-width="2"/><text font-size="11" font-weight="700" text-anchor="middle" font-family="Quicksand, sans-serif" fill="#3b3248"></text></g>` : ""}</svg>`;
    if (!t.go) { if (done) done(); return () => {}; }
    const svg = box.firstChild, line = document.createElementNS("http://www.w3.org/2000/svg", "path"), $ = q => svg.querySelector(q); line.setAttribute("d", t.go);
    const L = line.getTotalLength(), stops = t.says.map(([x, y, words]) => { let best = 0, bd = 1e9; for (let d = 0; d <= L; d += 1.5) { const p = line.getPointAtLength(d), e = Math.hypot(p.x - x, p.y - y); if (e < bd - .6 || (words === "Again?!" && e < 3)) { bd = Math.min(bd, e); best = d; } } return { d: best, words }; }).sort((a, b) => a.d - b.d);
    let d = 0, wait = 400, k = 0, round = 0, last = 0, raf = 0, hop = 0, print = 0;
    const place = () => { const p = line.getPointAtLength(d), b = Math.abs(Math.sin(hop)) * 2.5; $(".kit").setAttribute("transform", `translate(${p.x} ${p.y - b})`); $(".kit").setAttribute("opacity", t.under && p.x > t.under[0] && p.x < t.under[1] ? 0 : 1); return p; };
    function frame(now) {
      const dt = Math.min(50, now - (last || now)); last = now;
      if (wait > 0) { wait -= dt; if (wait <= 0) $(".says").setAttribute("visibility", "hidden"); }
      else if (d >= L) { if (++round >= 2) { if (done) done(); return; } d = 0; k = 0; print = 0; $(".prints").innerHTML = ""; wait = 300; }
      else { d = Math.min(L, d + dt * .055); hop += dt / 70; if (stops[k] && d >= stops[k].d - .8) { const p = line.getPointAtLength(stops[k].d), s = stops[k].words, w = s.length * 6.6 + 14, x = Math.max(w / 2 + 2, Math.min(198 - w / 2, p.x)), y = p.y > 42 ? p.y - 37 : p.y + 18; $(".says rect").setAttribute("x", x - w / 2); $(".says rect").setAttribute("y", y); $(".says rect").setAttribute("width", w); $(".says text").setAttribute("x", x); $(".says text").setAttribute("y", y + 12.5); $(".says text").textContent = s; $(".says").setAttribute("visibility", "visible"); k++; hop = 0; wait = 1100; } else if (d >= L) wait = 900; }
      const p = place(); if (d - print > 9 && !(t.under && p.x > t.under[0] && p.x < t.under[1])) { print = d; $(".prints").insertAdjacentHTML("beforeend", `<circle cx="${p.x}" cy="${p.y}" r="2" fill="#e0604a" opacity=".55"/>`); }
      raf = requestAnimationFrame(frame);
    }
    place(); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { if (done) done(); } else raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  };
})();
