/* Maze-making tricks. Each shows ONE move, never a whole maze to copy. Add a trick by adding a row.
   art: inside a 200 x 120 picture. w = wall, p = the cat's way. */
(function () {
  const w = d => `<path d="${d}" fill="none" stroke="#3b3248" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const p = d => `<path d="${d}" fill="none" stroke="#e0604a" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#c8f0e0" stroke="#3b3248" stroke-width="3"/>`;
  const star = (x, y) => `<path d="M${x} ${y - 11}l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffe58f" stroke="#3b3248" stroke-width="2.5" stroke-linejoin="round"/>`;
  const arm = (turn, tag) => { let d = ""; for (let i = 0; i <= 40; i++) { const r = 8 + i * 1.15, a = turn + i * .1; d += (i ? "L" : "M") + (100 + r * Math.cos(a) * 1.4).toFixed(1) + " " + (60 + r * Math.sin(a)).toFixed(1); } return tag(d); };
  window.FMZTricks = [
    { id: "way", name: "Way first", do: "Draw the real way first, very lightly. Put the walls in after.", ask: "Can your way visit every corner of the page?",
      about: "Many maze makers start with the way through and add the wrong turns later.", art: p("M22 24C80 0 60 70 110 50S120 110 60 100M60 100C100 128 170 110 178 88") + dot(20, 26) + star(180, 82) },
    { id: "fib", name: "The long fib", do: "Make a wrong way that goes on and on before it stops.", ask: "How far can you fool someone?",
      about: "Maze makers call this a false path. A long one is much sneakier than a short one.", art: w("M10 46H70V10M10 74H70V110M98 10V46H176V100H112V74H150") + w("M98 110V74") + p("M20 60H84V20M84 60H162V88H128") + dot(18, 60) },
    { id: "gate", name: "The one gate", do: "Make two big places. Join them with only one little gate.", ask: "What could hide the gate?",
      about: "Maze artist Christopher Berg thinks of a maze as areas joined by small openings. He calls them bottlenecks.", art: w("M96 50C88 8 16 8 14 60S88 112 96 72M96 50H108M96 72H108M108 50C116 8 184 8 186 60S116 112 108 72") + p("M50 60H154") },
    { id: "pool", name: "The whirlpool", do: "Spin three or more roads into one middle.", ask: "Which road gets out?",
      about: "Christopher Berg uses these a lot. He calls one a vortex. In the middle, every road looks the same.", art: [0, 1, 2].map(k => arm(k * 2.094, w)).join("") + [0, 1, 2].map(k => arm(k * 2.094 + 1.05, p)).join("") },
    { id: "bridge", name: "The bridge", do: "Let one road go over another road.", ask: "Where does the under road come out?",
      about: "A maze with bridges is called a weave maze, because its paths go over and under like cloth.", art: w("M8 46H74M8 76H74M126 46H192M126 76H192M76 8V112M124 8V112") + w("M66 38L76 46M66 84L76 76M134 38L124 46M134 84L124 76") + p("M100 12V108M16 61H66M136 61H186") },
    { id: "loop", name: "Round and round", do: "Put an island in the road, so the cat can walk in a circle.", ask: "Will they notice they came back?",
      about: "Keeping one hand on the wall solves many mazes. An island with the finish inside can beat that trick.", art: w("M8 44H46C60 4 150 4 156 44H192M8 76H46C60 116 150 116 156 76H192") + w("M78 60C78 38 126 38 126 60S78 82 78 60Z") + p("M14 60H56C60 14 144 14 146 60S60 106 56 60") },
    { id: "back", name: "Guard the finish", do: "Make wrong roads start at the finish too.", ask: "What if someone starts at the end?",
      about: "Lots of people solve a maze backwards. Wrong roads near the finish are for them.", art: w("M84 44V10M116 44V10M84 76V110M116 76V110M84 44H30V76M84 76H52M116 44H190M116 76H190M84 10H116") + p("M100 32V20M78 60H42M122 60H186M100 88V108") + star(100, 58) },
    { id: "shape", name: "Inside a thing", do: "Draw a big thing. Put the roads inside it.", ask: "What is the cat walking through?",
      about: "A fish, a cake, a robot, a shoe. If it has an inside, it can be a maze.", art: w("M18 60C46 8 116 8 146 54L186 22V98L146 66C116 112 46 112 18 60Z") + w("M70 24V60M96 96V56H124") + `<circle cx="46" cy="52" r="4" fill="#3b3248"/>` },
    { id: "mine", name: "Your own trick", do: "Invent one nobody has thought of.", ask: "What is it called?",
      about: "Write its name on the page. Then it is a real trick, and it is yours.", art: `<rect x="24" y="12" width="152" height="96" rx="14" fill="none" stroke="#3b3248" stroke-width="4" stroke-dasharray="10 9"/><text x="100" y="80" text-anchor="middle" font-size="58" font-family="Patrick Hand, cursive" fill="#3b3248">?</text>` }
  ];
  window.FMZTrickArt = t => `<svg viewBox="0 0 200 120" role="img" aria-label="${t.name}">${t.art}</svg>`;
})();
