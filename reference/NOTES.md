# What Aman's campus photos show

The photos are in `reference/photos/`. They stay on this laptop (git ignores them) because students are recognisable in some of them. Use them to compare by eye, not as textures in the game.
"Aman" marks what Aman said. "Seen" marks what is read from the photo. First batch saved 2027-01-01; a detailed set will follow from campus.

| Photo | Shows | Use in task |
|---|---|---|
| 01 hall block, close, July 2025 | Side of a hall block | 3, 4, 10 |
| 02 hall block over the field, evening, another season | Same kind of block, whole length | 1, 2, 3, 10 |
| 03 gulmohar, April 2026 | Roadside tree in flower | 5 |
| 04 avenue with cyclists | Road, footpath, canopy, students | 2, 5, 6, 8 |
| 05 blue cycle track in rain | Cycle track beside a brick wall | 2, 9 |
| 06 wet footpath | Six-sided paving blocks, kerb, sign | 2, 8, 9 |
| 07 hall basketball court | Court, hoop, floodlights | 2, 8 |
| 08 hall boundary wall, wet | Brick wall with black growth | 3, 9 |
| 09 Hall 2, B2 corridor | Corridor in front of the rooms | 3, 4, 10 |
| 10 Hall 1 front gate from the road, night | Pillars with lamps, iron gates, railing, hoop, SIS room | 10 |
| 11 SIS room of Hall 1, from inside | Guard room, board, tin roof, desks | 10 |
| 12 Hall 1 garden and canteen front, night | Round road, hedge, lamp, canteen door | 10 |
| 13 Hall 1 canteen from the side, night | Dark slits, canopy, link to the hall office | 10 |

## Hall blocks (01, 02)
- Aman (2027-01-01, corrects an earlier note that all halls before Hall 12 look alike): the hall colours already in the map are right. Maroon brick as in photos 01 and 02: Halls 1, 2 and 5. Light blue: Hall 3. Cream: Halls 7, 8, 9, 10, 11 and 14. Keep them.
- Seen: three floors, flat roof with a plain cream band on top. Deep maroon painted brick in tall panels, not orange. Cream frame: full-height pillars between bays, thin bands at each floor.
- Aman: photo 02 is Hall 2, which looks like Hall 1.
- Seen, one bay: brick panel, recessed window with dark metal frame and grille, brick panel; cream panel under the window, small cream sunshade over it. Narrow dark slits beside the pillars. Cream drainpipe down the front, low cream plinth.
- Seen: one part of the long side is nearly all brick with rows of small high windows (use unknown, ask).
- Rain stains run down from the roof band.

## Room blocks and their corridors (09)
- Aman: a hall is divided into blocks, a block into floors, and every floor has rooms with a walking corridor in front. The corridor is open along one side. Photo 09 is Hall 2, block B2.
- Aman (corrects the earlier note): in Hall 1 every corridor is on the same side, on your right as you stand in front of the gate (south). Each floor of a block has 16 rooms, with the bathrooms in the middle. Every room door has its own colour.
- Aman: the blocks are joined to the front gate through paths and corridors, and cycles are ridden in the ground floor corridors.
- Seen: thick square cream pillars, a low solid wall, a gap, a wide flat rail at waist height, a deep beam under the ceiling. Smooth dark grey cement floor with thin joints. Cream wall, blue-grey doors set back, a slatted vent above each. White ceiling.
- In the game: `js/explore/hall-blocks.js`, walk mode only, Hall 1 only. Halls 2 and 5 are back to the look of the map until there are photos. Ground floor corridors can be walked and cycled, and have no railing: people step down anywhere (Aman). The upper floors can only be seen.

## Front of Hall 1 (10 to 13)
- Aman: **the map made by the friends is the truth. Do not change its buildings or add roads that are not real.** Only blocked entrances may be opened.
- Aman: no road runs through the middle, between the blocks. The outer paths are right.
- Aman: right at the gate is the room of the SIS guards, who handle entry and exit. Every entry and exit gate, hall or academic area, has such a room. The guards themselves come later.
- Aman: just after the gate comes the round road with flowers, then the canteen. A road on each side of the canteen leads to the mess, one of them past the hall office.
- Aman: coming from the gate, the hall office is on the left side of the canteen. The path behind the mess, near 5th Avenue, is real.
- In the game: `js/explore/gates.js`, walk mode only. The roads are `front` in `js/world/hall-walls.js`. Gates 1 to 5 keep the guard rooms that the map already has.

## Boundary of every hall (08)
- Aman: every hall is closed in by this wall, and only the front and back gates are open.
- Seen: orange-red painted brick, with stretches of black metal railing between brick parts. Black-green growth in large patches, mostly in the middle and lower parts. Soil and weeds at the foot.
- In the game: `HALL_WALLS` in `js/world/hall-walls.js`, about 1.9 m high, along the `resid` outlines in `campus.json`, pulled in where an outline lies on a pavement. Halls 1 to 5, 7 to 13, Girls Hall 1 and Girls Hall 6.
- Aman: the front gate of a hall is where a road or path connects it to the road. Unclear halls get sorted out later.
- Front gates from a mapped road, path or main entrance: Halls 2, 3, 4, 5, 7, 8 (two, in and out), 9, 10, 11, Girls Hall 1. From the name-board entrance: Halls 12, 13. Girls Hall 6: AB and CD gates from the route data.
- Back gates: Hall 1 (Aman), Hall 8 north (path), Hall 5 (closed iron gate at the closed connector road, a guess). Unknown: 2, 3, 4, 7, 9, 10, 11, 12, 13, Girls Hall 1.
- No wall between Halls 10 and 11: they share a lawn and a path on the map (a guess).
- Hall 14 has no wall yet: no entrance on the map. The shops on the west side of Hall 8 are behind the wall (ask).
- Guesses, to check on campus: wall height, how often the railing comes, the look and width of both gates, the paving at the gates.

### Hall 1 gates
- Aman: the front gate is right in front of Saumya Sports. The back gate is behind the mess, towards the PE ground (main ground).
- On the map: both match entrance points already in `campus.json`, lying on the Hall 1 outline. Front: x -384.8, z 435.2 (west side; Saumya Sports is at -410, 440). Back: x -203.3, z 409.1 (east side, 5th Avenue; mess at -261, 432; PE ground at -117, 471).
- The basketball court at -222, 362 is in the right place (Aman). Painted as in photo 07; hoops and floodlights are still missing.
- The game now starts just outside the front gate, at -386, 435. Trees are kept out of both gateways.
- In the game: outer paths are `paths` of Hall 1 in `js/world/hall-walls.js`.

- Aman: Gupta Shake opens straight onto 5th Avenue, it is not behind the wall. In the game the wall goes round the back of the shop.

## Boundary of the academic area
- Aman: walled like the halls, with entry and exit only through its gates.
- In the game: `AREA_WALLS` in `js/world/hall-walls.js`. Gates 1 to 5 from `campus.json`, plus the unnamed gate at the north end of 6th Avenue (-402.5, -498.4).
- Why the line goes beyond Gates 4 and 5: both stand across a road, so the roads behind them are inside (DJAC, NCL, the labs, CESE, the buildings west of 6th Avenue).
- Aman confirmed (2027-01-01): DJAC, NCL, CESE, the labs and the buildings west of 6th Avenue are inside; the north gate on 6th Avenue is open; the closed gates and blocked paths below are right.
- Closed iron gates, because a road meets the wall and no gate is mapped: 4th Avenue beside the Faculty Building Annexe (55, 150), and the road past DJAC at the north side (-161.6, -508).
- Paths that now end at the wall: 6th Avenue near BSBE (z 252), and the footpath round the New Lecture Hall Complex, on both sides, with its steps.

## Roads and paths (04, 05, 06)
- Aman: many roads have three parts: footpath, main road, footpath. Not everywhere. Some have a blue cycle track, well away from the footpath.
- Seen: pale grey asphalt, white edge line, short yellowish dashes in the middle, rough broken asphalt edge, concrete gutter, low kerb (black and white in 06).
- Seen: footpath of six-sided blocks, grey with some reddish ones. Cycle track: worn blue paint showing grey, yellow dashes, white edges.

- Aman (2027-01-01): the blue cycle track is on the academic side of IIT Kanpur Main Road, along the academic wall, between 6th Avenue and Gate 2. In the game: `BLUE_TRACK` in `js/world/hall-walls.js`; its width and exact line are a guess.
- In the game: footpaths, kerb and gutter only along the main roads (`MAIN_ROADS` in `js/explore/street.js`, a guess); other lanes have earth at the sides.

## Trees (01 to 06)
- Aman: roadside trees are there for beauty or shade. Inside halls they are mostly fruit trees, mainly mango, and lots of safeda (eucalyptus): tall, with white trunks.
- Aman (2027-01-01): inside halls mango is the main tree, and safeda is very common. Other kinds grow too. Any place will do for now; he corrects them later.
- Aman (2027-01-01): every hall has well kept, decorated gardens with many kinds of flowers, in front of the hall, inside its boundary, where nobody walks.
- Seen in 12: a low clipped hedge round the garden with small saw-tooth edging at its foot, an inner hedge ring, big shrubs (one with yellow-green leaves, like a croton), a slim young tree and a lamp post.
- Seen: crowns meet over the road and cover the sky, trunks lean and fork low, twigs hang down. Gulmohar has a wide flat crown, orange-red flowers and fallen petals under it.
- In the game (walk mode, `js/explore/flora.js`): every tree keeps its place from the map and gets a kind by where it stands. Inside halls about half mango and a quarter safeda; along main roads rain tree, neem, peepal, some gulmohar and safeda, ashoka in short rows; elsewhere a mix, safeda in groups. Gulmohar and amaltas flower from April to June.
- In the game (`js/explore/gardens.js`): the round garden of Hall 1 follows photo 12. Every other hall with a boundary wall, and Hall 14, has one front garden in one of five layouts. Most also have beds at the walls and inside the gate, and bougainvillea on the boundary wall. Flowers follow the season. Hedges are solid, flowers are not. No garden lies on a road, path, gate or doorway, or within 2.5 m of an open corridor.
- Only photo 12 shows a real garden. All other places, sizes, colours and plants are guesses (see `DOUBTS.md`, 28 and 38 to 42).

## Ground by season
- 01 (July): short bright green lawn. 02: dry, grey-brown grass with a few bits of litter.

## Courts (07)
- Aman: every hall has a basketball court. The exact place in each hall is to be fixed later.
- Seen: blue court, green outside, maroon key, light blue inside the three-point line, white lines. Red and white striped hoop post, clear board. Floodlight poles on concrete blocks.
- In the game: all 15 basketball courts are painted like this (`paintCourt` in `js/world/ground.js`); hoops and floodlights are still missing.

## Students (04)
- Large backpacks, mostly dark blue, checked shirts and T-shirts, jeans, sports shoes. Many cycles side by side.

## Still needed from campus
Photos of both gates of Hall 1, the long front, a corridor, the courtyard, the signboard, the cycle stand, the mess, and where the basketball court is.

## Inside the hall corridors
- In the game: `js/explore/corridors.js`, walk mode only. The corridor itself (pillars, roof, collisions) is still built in `js/landmarks/halls.js`. Its pillars, roof and light marble are a guess; Aman is fine with the marble (2027-01-01).

## Small things on the buildings (01, 02, 09, 12, 13)
- Seen: cream drainpipes beside the pillars (01), round openings that look like exhaust fans at the bathroom windows (02), clothes on lines between the pillars, slippers at the doors, a cable along the top of the wall and a small white box with a cable (09).
- Aman: every floor of every block has several Wi-Fi points, and there are LAN connections.
- In the game: `js/explore/lived.js`, walk mode only. It adds things to the walls, corridors, balconies and roofs that the map already has; no outline, height, door or stair was changed.
- Halls: clothes, slippers, buckets, chairs and bins, drainpipes, fans, a few coolers with rust below. Fewer clothes in rain.
- Wi-Fi and LAN: in the Hall 1 blocks four points on each floor, one cabinet a floor and a cable with a branch to every room. In the other hall blocks two points and one cabinet a floor, on the longest side. Also at hall and academic entrances and in the covered walkways.
- Academic buildings: AC units in loose rows, notice boards with blank papers and tube lights at the entrances.
- Flat roofs: round black or white tanks on low stands, pipes, a few antennas, railings only on the boxes of the map. The box tanks of the map are hidden while walking. Solar panels stay.
- Dustbins: Aman wants them in every corridor corner of each hall, and along the roads at corners or every 200 m, so that the campus looks clean. In the game: one at each end of every hall corridor, on every floor that can be seen; halls whose corridors are inside have them at the ends of the blocks. Beside the roads a green and a blue one in a steel frame, never more than about 200 m apart.
- Only what was seen or told above is known. Places, numbers and colours are guesses (see `DOUBTS.md`, 30 to 37).

## People and guards
- In the game: `js/explore/wardrobe.js` (who everybody is and what they wear), `js/explore/people.js` (body, movement), `js/explore/guards.js` (SIS guards), walk mode only. `js/explore/lineup.js` is only for development (`?people=1`).
- Clothes follow the season, the hour and the rain at the moment somebody appears, out of sight. Plain clothes, no names or logos.
- One or two guards at each guard room, day and night, never on the path. Uniform, cap and places are guesses (see `DOUBTS.md`, 43 and 44).

## Animals
- Aman (2027-01-02): dogs are everywhere, in the halls and colony, corridors, near the messes and on the roads, and are the most common. Peacocks are very common too, about 40 for every 100 dogs: near trees, most of all early in the morning, also at noon and in the evening, and they fly off when people come close. A leopard comes very rarely, only to forest-like parts far from people, in very cold or very hot weather.
- In the game: walk mode only. About 9 dogs and 2 to 5 peafowl within about 80 m of you, 4 squirrels, 7 to 14 small birds, 1 to 3 egrets and 2 or 3 kites; about 60 % of that on phones. At night only dogs and roosting peafowl stay.
- Leopard: only in the woods of the map, at least 90 m from every building, in winter and summer. Once a minute there is a 1 in 20 chance (less by day), then none for 30 minutes. It keeps its distance and runs off. Nothing bad can happen to the player.
- **Dogs (Aman, 2027-01-03):** they bark, but not every time somebody passes; at night they bark among themselves and fight; sometimes they chase people on cycles; now and then, in winter more often, there is a mother with a few puppies. Squirrels are on most trees. Peacocks and birds are fine as they are.
- How it works (`js/explore/dogs.js`): each dog has a temper and a heat. A cycle or runner coming near, a stranger at night, other dogs barking and a quarrel make it hotter, and the heat fades in seconds. Above a limit it barks in bouts. Barking makes it tired, and it gets used to you. `faunaLife.pack.force('quarrel' | 'play' | 'howl' | 'song' | 'chase' | 'litter')` starts a scene for a test.
- A dog turns head first and walks a bend (`steer`), its spine bends and its feet step round. It never touches you or your cycle, and stops when you stop.
- Sizes used (usual sizes of the species, no photo of a campus animal was measured): dog 52 cm at the shoulder (44 to 58), peacock 95 cm standing with a train of about 1.3 m, peahen 82, squirrel 6 cm at the shoulder, crow 24, myna 16, pigeon 19, parakeet 17, egret 48, kite 26 cm standing, leopard 62 cm at the shoulder.
- `python3 tools/fauna.py` makes the files in `assets/fauna/` again (it says what it needs). Open the game with `?fauna=1` to look at one animal: left and right change the animal, up and down what it does, C the coat of the dog, 1 to 4 one side only, space stops it.
- New random choices use a row of their own, so nothing on the map moves.

## Messes, canteens and small life
- Aman (2027-01-03): every hall gets its mess (with an inside) and its canteen. Meals: 8:00 to 10:00, 12:30 to 14:30, 19:30 to 21:30, with a rush of people going in and out. **No cows and no nilgai.** Monkeys are very rare and few; they make trouble in the corridors, take shoes from the doors and very rarely food. 1 or 2 cats at each mess. Butterflies in every season, flies and insects at the lamp poles, frogs only very rarely, some halls flooded by rain. More birds, but only the common ones of Kanpur. Nests on different trees, feathers and paw prints are welcome.
- `js/explore/mess.js` builds the rooms and canteens, `js/explore/mess-life.js` the people in them (up to 80 near you, 28 on phones: they come, queue, take a plate, sit, eat, wash and leave). Only the nearest mess and canteen have people. `messLife.force(1)` starts a rush at any hour, `messLife.force(null)` ends it.
- `js/explore/guests.js`: cats, monkeys, kingfisher, and dogs that wait at the mess door or are fed at the canteen. `faunaLife.guests.force('troop' | 'catdog')` starts a scene for a test.
- Aman (2027-01-02): people must be able to walk all the way from the corridors of the blocks, along the covered corridor, to the mess. Before, the covered corridors were only buildings, so nobody used them. `js/explore/hall-ways.js` adds their middle lines to the network that students follow, and joins them to the block corridors, the mess doors and the paths that touch them. At meals about 60 of 100 visitors start in the corridors. Nothing is drawn: no road, path or building was added.
- Where the map has no corridor up to the mess (Halls 4, 7, 10 to 14), people take the shortest free way over open ground. These ways are found by `tools/hall_ways.py`; run it with `--check` after a change to gardens, walls or corridors, and with `--write` to find them again.
- `js/explore/small-life.js`: butterflies, dragonflies, lamp insects, bats, nests, feathers, paw prints, falling leaves, shoes, frogs, owl, geckos and flood water. `smallLife.flood.set(.09)` shows the water at once.
- The map view stays as it was. Walkways that the map draws straight through a mess are left out while walking.
