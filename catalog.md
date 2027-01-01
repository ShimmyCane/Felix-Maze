# Felix Maze: serials

Every sheet has a serial like **813-407**, on top and again at the bottom. On `go.html`, type it in ⚙️ (the last three signs are enough), or add it to the address: `go.html#813-407`.

```
 8   1   3  -  407
 │   │   │      └── counter, in hex. One series, never reused
 │   │   └── 3: made for V2 (V1 used 0 to 2)
 │   └── kind of puzzle
 └── theme, as in V1
```

- **Theme:** 1 history · 2 famous places · 3 art · 4 nature · 5 systems and maps · 6 math · 7 music · 8 stories
- **Kind:** 1 walls and islands · 2 odd rooms · 3 over and under · 4 keys and doors · 5 hops · 6 one way only · 7 patterns · 8 jumps · 9 count and collect
- **V1 was different here:** its second digit was the level. These have no level, because nobody has timed them yet.
- **Counters:** 401 to 424 are used. Next is 425. V1 keeps 001 to 3FF.

## Adding or replacing a maze

1. Write its function in `tools/make_thirty.js` and add a line at the end of `LIST` in `tools/make_go.js`. Give it an idea no other sheet has.
2. To retire one, keep its line and counter here, marked retired.
3. Give it its rule in `js/go-play.js`, so it can be played. Make the files, teach `tests/go_test.js` to solve it with separate code, and look at the printed page.

## The list

| Serial | Title | Kind | Inspired by |
|---|---|---|---|
| 423-401 | The Whirlpool | Odd rooms | whirlpools |
| 813-402 | Inside the Giant Cat | Walls and islands | Felix the cat |
| 843-403 | Three Keys | Keys and doors | adventure games |
| 533-404 | Spaghetti Bridges | Over and under | a bowl of spaghetti |
| 653-405 | Number Hops | Hops | Sam Loyd (1841 to 1911) |
| 563-406 | One-Way Town | One way only | Robert Abbott, maker of logic mazes |
| 813-407 | The Terrible Dogfish | Walls and islands | Pinocchio, by Carlo Collodi (1883) |
| 813-408 | Rocket With No Dead Ends | Walls and islands | Jules Verne, From the Earth to the Moon (1865) |
| 413-409 | Steal the Egg | Walls and islands | Barnum Brown, fossil hunter |
| 313-40A | Mirror Wings | Walls and islands | Maria Sibylla Merian (1647 to 1717) |
| 423-40B | Honeycomb | Odd rooms | bees |
| 223-40C | Three Cats, One Pyramid | Odd rooms | the pyramids of Giza, in Egypt |
| 423-40D | Cracked Mud | Odd rooms | Racetrack Playa, a dry lake in Death Valley |
| 423-40E | Tree Rings | Odd rooms | trees |
| 423-40F | Sunflower | Odd rooms | sunflowers |
| 333-410 | The Love Knot | Over and under | the Book of Kells, made around the year 800 |
| 133-411 | Whose Noodle? | Over and under | the oldest noodles ever found |
| 243-412 | Castle of Four Keys | Keys and doors | Bodiam Castle, in England |
| 143-413 | Brittle Keys | Keys and doors | the first locks |
| 543-414 | Shannon's Switches | Keys and doors | Claude Shannon (1916 to 2001) |
| 653-415 | Knight Night | Hops | al-Adli, chess master of Baghdad |
| 653-416 | Arrow Field | Hops | the compass |
| 653-417 | Out of the Gold Mine | Hops | Sam Loyd, Back from the Klondike (1898) |
| 753-418 | The Frog Waltz | Hops | Johann Strauss, the Waltz King |
| 463-419 | Penguin Pond | One way only | penguins |
| 563-41A | No Left Turns | One way only | delivery drivers |
| 563-41B | Runaway Train | One way only | George Stephenson, railway maker |
| 873-41C | Cat Cat Cat | Patterns | Lewis Carroll, who wrote Alice in Wonderland |
| 473-41D | Mountain Goat | Patterns | mountain goats |
| 373-41E | Left Foot, Right Foot | Patterns | Paul Klee (1879 to 1940) |
| 373-41F | Same but Different | Patterns | Sophie Taeuber-Arp (1889 to 1943) |
| 583-420 | Wormholes | Jumps | Albert Einstein and Nathan Rosen |
| 383-421 | Up and Down Tower | Jumps | M. C. Escher (1898 to 1972) |
| 583-422 | Hotel of Broken Lifts | Jumps | Elisha Otis (1811 to 1861) |
| 693-423 | Every Fish Once | Count and collect | William Rowan Hamilton |
| 693-424 | Exactly 70 | Count and collect | Henry Dudeney (1857 to 1930) |
