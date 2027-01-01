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

## Hall blocks (01, 02)
- Aman: the side looks the same for all halls, except the newly built ones from Hall 12 onward.
- Seen: three floors, flat roof with a plain cream band on top. Deep maroon painted brick in tall panels, not orange. Cream frame: full-height pillars between bays, thin bands at each floor.
- Aman: photo 02 is Hall 2, which looks like Hall 1.
- Seen, one bay: brick panel, recessed window with dark metal frame and grille, brick panel; cream panel under the window, small cream sunshade over it. Narrow dark slits beside the pillars. Cream drainpipe down the front, low cream plinth.
- Seen: one part of the long side is nearly all brick with rows of small high windows (use unknown, ask).
- Rain stains run down from the roof band.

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
- Aman: paths connect the canteen and every block. In the game: `paths` of Hall 1 in `js/world/hall-walls.js`; the exact lines are a guess.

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
- Seen: crowns meet over the road and cover the sky, trunks lean and fork low, twigs hang down. Gulmohar has a wide flat crown, orange-red flowers and fallen petals under it.
- In the game: trees stand apart, and narrow cone trees line the avenues. That is the biggest difference from photo 04.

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
- In the game: `js/explore/corridors.js`, walk mode only. The corridor itself (pillars, roof, collisions) is still built in `js/landmarks/halls.js`. The look is a guess until there is a photo.
