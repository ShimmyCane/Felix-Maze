# Making mazes: research for V2

2027-01-01. **How this was done:** web searches. The pages themselves were blocked by this session's network rules, so everything here comes from search extracts, not full reading. Check a source before relying on a detail. V1's research on generators and difficulty is in `../V1/maze_research.md`.

## 1. How people make mazes by hand

- **Way through first.** Start, finish and one light line between them, then false paths: [Kitchen Table Classroom](https://www.kitchentableclassroom.com/design-a-maze/), [Do You Maze, cut-thru maze](https://doyoumazecom.squarespace.com/blog/how-to-make-a-cut-thru-maze).
- **Or walls as you go.** In a [free-drawn maze](https://doyoumazecom.squarespace.com/blog/how-to-make-a-free-drawn-maze) you draw walls from the entrance and always leave one route open. This may be closer to how Felix draws. Ask him before teaching the other way.
- **Areas and bottlenecks; vortexes.** Christopher Berg's approach, as described by [Xu and Kaplan](https://cgl.uwaterloo.ca/jiexu/paper/xu_siggraph07.pdf) ([more on maze design](https://cs.uwaterloo.ca/~csk/other/mazes/)).
- **Longer false paths and more choices make it harder** (Do You Maze). Same as V1's findings.
- **From a picture.** One pencil artist blocks in shapes first, then fills them with paths: [hand-drawn pencil mazes](https://www.rollingballsculpture.com/post/hand-drawn-pencil-mazes). It warns that one tiny opening can change a whole section, which is why the page shows where the cat can go.

## 2. AI and mazes today

- **Drawing.** [GenPuzzle](https://arxiv.org/html/2609.05902v1) (2026 preprint): three leading image models scored roughly 28 to 33 on its maze tracks, which ask a model to draw a route and leave the maze intact. [MMGR](https://arxiv.org/html/2512.14691): the best model succeeded on 22.67% of easy and 7.33% of hard mazes. These test solving by drawing, not inventing a maze; no good test of inventing turned up.
- **Solving from a picture.** [From Pixels to BFS](https://arxiv.org/html/2603.26839v1): from 91% for the best model down to 2 to 6% for the Claude models tested. So an AI, this one included, should not be trusted to judge Felix's maze by looking.
- **Text grids.** [Do LLMs Build Spatial World Models?](https://arxiv.org/pdf/2604.10690): success only under narrow conditions.
- **Slop.** Sellers of maze-book tools say image-made mazes often have sealed paths ([example](https://kdpfolio.com/generators/maze)). That is marketing, not evidence, but it fits the tests above.
- **Ordinary code** makes perfect mazes easily. Being correct was never the missing part. A maze is worth solving because someone is trying to trick you.

## 3. Children making mazes

- **Draw, test, swap.** [Kennedy Center lesson](https://www.kennedy-center.org/education/resources-for-educators/classroom-resources/lessons-and-activities/activities/tap/maze-making-with-ben-pawlowski/) (solve with a dry-erase marker so the sheet can be reused), [Twinkl](https://www.twinkl.com/resource/how-to-draw-a-maze-t-tp-1640341276) (swap with a friend), [NZ Maths](https://nzmaths.co.nz/node/186/printable/print) (a friend solves it and gives directions). Teaching practice, not research.
- **Making your own problems.** Goldenberg connects puzzles and problem posing with Papert's long, active projects ([paper](https://openjournals.library.sydney.edu.au/CAL/article/view/15256/13826)). Reviews of problem posing in maths are encouraging.
- **Gap:** no study found on children designing mazes. Claims about "spatial skills" from drawing mazes are opinion.

## 4. AI next to a child who creates

- [CHI study of children and generative AI](https://dl.acm.org/doi/10.1145/3772318.3790907): help children compare the output with what *they* meant.
- [Review of school-age creativity](https://journals.sagepub.com/doi/10.1177/07356331261486315): in one study, students who first gained from AI help later stopped exploring.
- **Our reading:** help that hands over a finished thing is the risk. Show one move, then get out of the way.

## 5. Photo to game: who has done it

- [Doodle Maze](https://github.com/ejdea/ProjectDoom) (student project, Android): a hand-drawn maze becomes a game; needs plain white paper and a dark line. [Form-N-Fun](https://f-droid.org/en/packages/com.formfun/) (Android): tilt a ball through a drawing.
- Neither is a website or clearly maintained, so a small web version is worth having. Nothing was copied from them.
- Reading methods: local thresholds and flood fill ([MathWorks](https://blogs.mathworks.com/loren/2010/04/21/a-mazing-way-to-learn-some-image-processing/)); broken walls are the hard part ([Wolfram](https://blog.wolfram.com/2010/11/03/amazeing-image-processing-in-mathematica)).
- Camera and candy ideas come from our own [Felix skittles](https://shimmycane.github.io/Felix-skittle-piano/); the code here is newly written.

## 6. Community

| Where | Good for | Care |
|---|---|---|
| Family, friends, class | The best first audience: Felix can watch them get lost | None needed |
| r/mazes on Reddit | People who draw mazes by hand and solve each other's | Adults' space: a parent looks and posts, with no name or age. Current rules not checked |
| [itch.io maze hub](https://itch.io/t/1092815/maze-hub) | Showing only mazes you made | Same |
| [Cricket Media](https://cricketmedia.com/submission-guidelines) contests, [Whirligig](https://magazine.byu.edu/?p=47183) | Children's art in a real magazine | Check they are still open, and the age limits. Highlights says it is closed to submissions |
| A maze artist, by letter | Ask one question and send one maze | A parent writes. None contacted |

## 7. Facts used in the lessons and mazes to go (2027-01-01)

From search extracts, as above.

- Hampton Court's hedge maze: planted about 1690; sources differ between 1689 and 1695 ([Guinness](https://guinnessworldrecords.com/world-records/66467-oldest-maze-hedge-maze), [Wikipedia](https://en.wikipedia.org/wiki/Hampton_Court_Maze)).
- Ariadne's thread and the coins of Knossos: [World History Encyclopedia](https://www.worldhistory.org/article/209/theseus--the-minotaur-more-than-a-myth/).
- One hand on the wall, why islands beat it, and filling dead ends: [maze-solving algorithms](https://en.wikipedia.org/wiki/Maze-solving_algorithm).
- Number mazes: [Sam Loyd's Back from the Klondike, 1898](https://en.wikipedia.org/wiki/Back_from_the_Klondike); [Abbott's number maze](https://www.logicmazes.com/n1mz.html). Ours is a new puzzle with four directions, not eight.
- One-way streets: [Robert Abbott's Traffic Maze in Floyd's Knob, 1962](https://en.wikipedia.org/wiki/Logic_maze). Ours uses simple one-way streets, not his turning rules.
- The PDF uses the Patrick Hand font by Patrick Wagesreiter (SIL Open Font License 1.1).

## 8. Facts in the blurbs of the thirty (2027-01-01)

From search extracts.

- [The Terrible Dogfish](https://en.wikipedia.org/wiki/The_Terrible_Dogfish) · [T. rex, 1902](https://www.amnh.org/explore/ology/ology-cards/003-tyrannosaurus-rex) · [Racetrack Playa](https://www.nps.gov/deva/learn/news/racetrack.htm) · [sunflower spirals](https://plus.maths.org/sunflowers) · [noodles of Lajia](https://www.nationalgeographic.com/history/article/4-000-year-old-noodles-found-in-china) (what they were made of is disputed, so not said)
- [Bodiam Castle](https://en.wikipedia.org/wiki/Bodiam_Castle) · [old locks](https://historyfacts.com/science-industry/article/brief-history-of-keys) (the "4,000 years" claim is disputed, so not said) · [Shannon's mouse](https://www.technologyreview.com/2018/12/19/138508/mighty-mouse/amp/) · [al-Adli's knight's tour](https://mayhematics.com/t/1a.htm)
- [Left turns](https://time.com/4727707/ups-no-left-turns/) · [Carroll's word game](https://en.wikipedia.org/wiki/Word_ladder) · [mountain goat hooves](https://www.nationalgeographic.com/animals/mammals/facts/mountain-goat) · [Einstein and Rosen](https://space.com/astronomy/wormholes-may-not-exist-weve-found-they-reveal-something-deeper-about-time-and-the-universe) · [Otis](https://time.com/4700084/elevator-patent-history-otis-safety) · [Hamilton's game](https://en.wikipedia.org/wiki/Icosian_game) · [Dudeney](https://mathshistory.st-andrews.ac.uk/Biographies/Dudeney/)
- From general knowledge, not looked up: Verne, Merian, bees, Khufu, tree rings, the Book of Kells, the compass, the waltz, penguins, Stephenson, Klee, Taeuber-Arp, Escher.
