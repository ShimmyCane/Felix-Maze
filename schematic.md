# Felix Maze V2: Schematic

**Status:** fifth draft (2.4.0), 2027-01-01. Tested on drawn stand-ins only: no real pencil, paper, iPad or Felix yet.
**Platform:** plain HTML/CSS/JS, no build, GitHub Pages. No database; kept mazes live in the browser.
**Conversation:** `convo/convo v2.0.md` (open) · **Old version:** `V1/`

## Why start again

V1 made mazes *for* Felix. He loves mazes, but what he likes is *drawing* them. More computer mazes give him more to solve and nothing to invent. So V2 turns it around:

> **Felix draws. The page plays.**

| The computer may | The computer may not |
|---|---|
| Show one trick, as one small move | Draw a maze in place of his, or finish his |
| Turn his paper into a game | Fix, smooth or move his lines |
| Show where the cat can go | Say right, wrong, or how good it is |
| Ask one question | Give a list of improvements |

## The loop

**Pick a trick → draw on paper → photograph it → someone plays it → ask one question → draw again.**

The scaffold is meant to fall away: first a trick card, then his own trick, then a blank page. If he skips the cards and just draws, it is working.

## What the research says

Details, links and how sure we are: `research/maze_making.md`.

| Question | Finding | What we do with it |
|---|---|---|
| How do people make mazes? | The way through first, then false paths. Christopher Berg works with areas joined by *bottlenecks*, and *vortexes* where several roads meet | Nine trick cards |
| Can AI make mazes now? | Image models still break them: on one 2026 test the three models scored about 28 to 33 out of 100 on maze tracks. Ordinary code does it perfectly, but that only makes more sheets to solve | Ordinary code reads and plays. No AI model inside |
| What helps children? | Lessons agree: draw, test, swap with a friend. Research on children making their own problems is encouraging. No study found on maze drawing itself | Testing and swapping are the heart of it |
| Does AI help children create? | Mixed. Some students stopped exploring after leaning on it | One nudge at a time, easy to ignore |
| Who else does this? | r/mazes has hand-drawn work; magazines take some children's art | Family first, then a parent posts if Felix wants |

## Concepts

| | Concept | What it is | Status |
|---|---|---|---|
| A | **Play your maze** | Photo or live camera. His drawing is the board and a kitten runs in it, leaving paw prints | **Built** |
| B | **Trick cards** | One move per card. A kitten acts it out and gets fooled. Prints a nearly empty page. 🎲 gives a silly starting point ("A lost sock is stuck in a whale's tummy"). The last card is his own trick | **Built** |
| C | **Watch them get lost** | After each turn the walk replays with a "?" where his maze fooled someone. Up to four players together | **Built** |
| D | **Pieces** | He adds fish, ghosts, keys and doors, by finger or with candy on the paper: green cat, red star, yellow fish, purple ghost | **Built** (candy not tried with real Skittles) |
| E | **My mazes** | A shelf of his named mazes on the home page. Later: print them as a real book to give away | Shelf **built**, book is a seed |
| H | **What is a maze?** | Six small steps: a maze, a labyrinth, Ariadne's thread, choose the road, a hedge maze, now you | **Built** |
| I | **Maze 101** | Seven steps: find forks and dead ends, two secret ways to solve, how to beat each one, build one, the fool test | **Built** |
| J | **Mazes to go** | 36 tricky mazes to solve, in nine kinds. On screen with a finger, on paper, or as a PDF for the car | **Built** |
| F | **Maze mail** | Draw half, post it to a cousin or grandparent, they draw the other half | Seed, needs no code |
| G | **Steal from a master** | One famous maze a month. Find one trick in it and use it | Seed |

**Next:** try it on his real drawings. Then the book (E), because a maker needs somewhere for finished work to go.

Left out on purpose: AI drawing or finishing a maze, a "maze score", streaks, more worksheets. The "?" is about the person playing, never a mark on Felix. Turning back for a fish, a key or a ghost doesn't count as fooled.

## Mazes to go

Felix is advanced, and V1's "hard" mazes took him seconds. So these are hard in different ways, not just bigger:

| Maze | Why it is tricky | Checked |
|---|---|---|
| The Whirlpool | Long spiral way; heading for the star is often wrong | No wall crossed, no way around |
| Inside the Giant Cat | The star is on an island | One hand on the wall fails, both hands |
| Three Keys | Each door sends you back across the maze | 540 squares at best; every key needed |
| Spaghetti Bridges | 43 bridges, 11 of them on the way | Way unbroken |
| Number Hops | A puzzle of numbers, after Sam Loyd (1898) and Robert Abbott | 41 hops at best |
| One-Way Town | Never stuck, always circling, after Robert Abbott (1962) | 37 streets at best |

Thirty more followed in 2.3.0 (`catalog.md` has the full list): egg there-and-back, mirror wings, three cats, brittle keys, swap switches, knight jumps, ice, trains, CAT CAT CAT, lifts and more.

How hard they feel is a guess until Felix tries them. Number Hops and One-Way Town may be much harder than they look.

## Live Photo maze: how it works

`js/reader.js` (no library, no AI, nothing uploaded):

1. Shrink the picture to 720 px. A line is thin and darker than the paper on **both** sides, so the edge of a shadow isn't a wall. Faint pencil counts where it joins a surer line.
2. Find round, vivid candy spots and turn them into pieces. Otherwise he taps them in.
3. Measure the typical road width. Keep the cat a little away from walls, so a tiny pencil gap is not a door (adjustable in ⚙️).
4. Work out what is outside the drawing, so the cat can't just walk around it.
5. The cat follows a finger only through white paper.

**Limits:** plain white paper, filling most of the picture. Lined or squared paper will read as walls. Drawn bridges don't work: the cat sees a crossing as walls. Coloured-in areas may read as walls. Very wide doors in the outer wall may let the "outside" leak in.

## Files

| File | What it holds |
|---|---|
| `index.html` · `tricks.html` · `photo.html` | Home and shelf · trick cards, idea dice, printing · play your maze |
| `js/reader.js` · `js/photo.js` | Reads the drawing, finds where a walker turned back · the board, pieces, playing, replay, camera |
| `js/tricks.js` | The cards (one row each), the silly ideas, the acting kitten |
| `js/art.js` · `js/sound.js` · `js/shelf.js` | Kitten and pieces · sounds made in the page · mazes kept in this browser |
| `intro.html` · `101.html` · `js/learn.js` · `js/lesson-boards.js` | The two lessons and their boards |
| `go.html` · `js/go.js` · `js/go-mazes.js` · `go/` | Mazes to go, and the PDF |
| `js/go-play.js` · `js/go-data.js` | The rules and boards for playing the mazes to go |
| `catalog.md` | Serials: what the digits mean, and the list |
| `tools/` | Makes the mazes, boards and PDF. Not used by the pages |
| `js/ui.js` · `css/app.css` | ⚙️, opt-in errors, version · the look |
| `js/testdrawing.js` · `tests/` | Two stand-in photos · reader tests and browser smoke test |

## How we'll know it works

Not by minutes on the page. Did he draw another one? Did he use a trick his own way, or name one? Did he ask someone to try it? If he only plays with the camera and draws less, we change it.
