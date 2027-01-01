# Felix Maze: Claude Code pointer

Purpose: help Felix draw his own mazes, and make them better his own way. **Felix draws; the page plays.**

- Design, research summary and concepts: `schematic.md`. Full research: `research/maze_making.md`
- Open questions: latest file in `convo/` (never compact; start a new version). To-do: `todo.md`. Builds: `version log.md`
- AI notes: `04 AI/brief.md`, `04 AI/lessons.md`
- `V1/` is the old maze generator: an archive. Don't extend it or link Felix to it as the main thing. Its rules are in `V1/CLAUDE.md`.

Run: open `index.html` (no build, no server; the live camera may need https, so use the GitHub page for it).
Check: `node tests/reader_test.js`, `node tests/go_test.js`, `node tests/play_test.js`, `node tests/play_ui.js [folder]` and `node tests/smoke.js [folder for screenshots]`.

Rules:
- **The computer never draws a maze in place of Felix's,** finishes his, or repairs a line. One exception, asked for by Jimmy (2027-01-01): `go.html`, tricky mazes to solve on the go. He asked for 30 more the same day, so there are 36. Each one must have its own idea, credit where it comes from, and link to the trick behind it. Never pad the set with reshuffles.
- Every printed maze uses the sheet template in `js/go.js`: title and serial on top, then the rule; serial, title, source and blurb at the bottom. Serials and how to add a maze: `catalog.md`. Never reuse a counter.
- Mazes to go can be played: the rules are in `js/go-play.js` (no drawing), the cat and controls in `js/go.js`, the boards in `js/go-data.js` (made by the tool). A new kind of maze needs its rule there too. Every maze must be playable, not only printable.
- Lessons (`intro.html`, `101.html`) show tiny boards to explain one idea; the 101 claims about a board are checked by `tests/go_test.js`.
- Mazes to go and lesson boards are made by `node tools/make_go.js`, then `node tools/make_pdf.js <font folder>`. The thirty are in `tools/make_thirty.js`. Don't edit `js/go-mazes.js` or `js/lesson-boards.js` by hand.
- With his own mazes, the page may show one trick, play his maze, show where the cat can go and where a player got fooled, and ask one question.
- No score, star rating, level or "better" from the machine. Felix and the people who play his maze decide.
- Paper first. Tricks show one move, never a whole maze to copy.
- Say what is seen, not what is wrong: a maze with no way through may be a joke on purpose.
- Few, short words. Blurbs (`about` in `js/tricks.js`) may read a couple of years older. Credit the artist or source of an idea; never trace.
- Public repo: Felix's first name only. No age, school or photos. His drawings and photos of them go in `private/` (ignored by git). Photos stay on the device; only mazes he keeps are saved, in that browser.
- Before a merge: bump the version in `js/ui.js` and every `?v=`, tint `--paper` slightly, add a line to `version log.md`.
