# Felix Maze: Claude Code pointer

Purpose: help Felix draw his own mazes, and make them better his own way. **Felix draws; the page plays.**

- Design, research summary and concepts: `schematic.md`. Full research: `research/maze_making.md`
- Open questions: latest file in `convo/` (never compact; start a new version). To-do: `todo.md`. Builds: `version log.md`
- AI notes: `04 AI/brief.md`, `04 AI/lessons.md`
- `V1/` is the old maze generator: an archive. Don't extend it or link Felix to it as the main thing. Its rules are in `V1/CLAUDE.md`.

Run: open `index.html` (no build, no server; the live camera may need https, so use the GitHub page for it).
Check: `node tests/reader_test.js` and `node tests/smoke.js [folder for screenshots]`.

Rules:
- **The computer never draws a maze for Felix,** finishes his, or repairs a line. It may show one trick, play his maze, show where the cat can go and where a player got fooled, and ask one question.
- No score, star rating, level or "better" from the machine. Felix and the people who play his maze decide.
- Paper first. Tricks show one move, never a whole maze to copy.
- Say what is seen, not what is wrong: a maze with no way through may be a joke on purpose.
- Few, short words. Blurbs (`about` in `js/tricks.js`) may read a couple of years older. Credit the artist or source of an idea; never trace.
- Public repo: Felix's first name only. No age, school or photos. His drawings and photos of them go in `private/` (ignored by git). Photos stay on the device; only mazes he keeps are saved, in that browser.
- Before a merge: bump the version in `js/ui.js` and every `?v=`, tint `--paper` slightly, add a line to `version log.md`.
