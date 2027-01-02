# Realism plan: IITK Explorer

The goal: a screenshot from the game should, at first glance, look like a phone photo taken on the IIT Kanpur campus.

One task at a time. Each task is done in the work chat, its report goes back to the planning chat, and only then is the next prompt written.

## Progress

| # | Task | Status | Speed after | Notes |
|---|---|---|---|---|
| 1 | Light, shadows and colour | Done | 44 fps at k 0.75 (before: 45 at 0.75). Without the 60 fps limit, k 1: about 68 fps (before: 74) | Day brightness 0.51 to 0.39. Look: `js/explore/light.js`. Test: `python tools/views.py --out name`. Still under the 50 fps aim, as before |
| 2 | Ground: roads, paths, grass | Done | 43.6 fps at k 0.75 (before: 44.1, same within the noise). Without the 60 fps limit, k 1: 75.9 (before: 67.5), 18 views | Streets while walking: `js/explore/street.js`, looks in `js/explore/surfaces.js`, scans in `assets/` (2.0 MB). Test: `--views main,ground`, `--season monsoon`. Still under the 50 fps aim. Most of the frame is now buildings and walls: split them into tiles in Task 3 |
| 3 | Walls and windows | Done | 46.0 fps at k 0.75 (before: 43.8). Without the 60 fps limit, k 1: 96.9 (before: 74.7), 18 views, charger in | Triangles per frame 1.79 million to 0.66 million: map meshes drawn in tiles (`js/explore/tiles.js`), lighter grass and far people. Blocks of Hall 1 with corridors: `js/explore/hall-blocks.js` (Halls 2 and 5 wait for photos). Other walls, glass and boundary walls: `js/explore/surfaces.js`. Test: `--views main,walls`. In normal play the graphics chip lowers its own speed, so fps stays under 50; compare versions only with the charger in |
| 4 | Building details | Done | 46.4 fps at k 0.75 (before: 45.7). Without the 60 fps limit, k 1: 90.0 (before: 89.1, the same within the noise), 8 heavy views, 5 runs each, charger in | Small things on walls, corridors, balconies and roofs, with Wi-Fi points and LAN: `js/explore/lived.js`, walk mode only. Hall 1 door colours: `js/explore/hall-blocks.js`. Dustbins in the hall corridors and along the roads (Aman). At most 56,000 triangles and 35 draw calls more anywhere on the campus. Test: `--views main,walls`. Places and numbers are guesses: `reference/DOUBTS.md` 30 to 37 |
| 5 | Trees, plants and hall gardens | Done, waiting for Aman's corrections | 47.1 fps at k 0.75 (before: 44.1). Without the 60 fps limit, k 1: 92.0 (before: 90.7, the same within the noise), 15 views, charger in | Triangles per frame 681,000 to 498,000. Nine kinds of trees by place, two shapes each, and flat pictures of them in the distance: `js/explore/flora.js`. Gardens, flower beds and bougainvillea at Halls 1 to 5, 7 to 14 and Girls Halls 1 and 6: `js/explore/gardens.js`. Walk mode only, the map is the same pixel for pixel. Test: `--views main,garden`. Places of the gardens are guesses |
| 6 | People | Done | No measurable change: about 40 fps before and after without the 60 fps limit, k 1, on battery (runs vary a lot, measure again with the charger in) | Made by Rohan, finished and joined with Task 5 on 2027-01-02. Each person keeps one look, a row in `js/explore/wardrobe.js`; bodies, clothes and walk in `js/explore/people.js`; 33 guards in `js/explore/guards.js`. About 10,000 to 15,000 more triangles per frame. Line-up: open with `?people=1`, or `python tools/people.py --out name --same`. Views: `--views people` |
| 7 | Animals, birds and camera | Done, waiting for Aman's corrections | Not measured on the laptop yet (built on a computer without a graphics card). Please run `python tools/views.py --out after --views main,animals`, normal and `--uncapped` | Dogs, peafowl, squirrels, crows, mynas, pigeons, parakeets, egrets, kites and a very rare leopard. Since 2027-01-03 also cats, rare monkeys, six more common birds and small signs of life, and a mess and canteen for the halls with people at meal times. Models: `tools/fauna.py`, `assets/fauna/` (3.2 MB). Bodies and movement: `js/explore/fauna.js`. Places and behaviour: `js/explore/fauna-life.js`. Camera: `js/explore/camera.js`. Look at each animal: `?fauna=1`. Up to 39,000 more triangles and 6 to 17 more draw calls in six normal views; about 0.1 to 0.2 ms of JavaScript when run in a row. Map not changed. Test: `--views animals` |
| 8 | Campus life and street details | Waiting | | |
| 9 | Rain, puddles and night | Waiting | | |
| 10 | Hall 1 from real photos | Started, needs photos | | Done early: start at the front gate, boundary wall with two gates, painted court. Also the academic area wall with its gates. Also walls and front gates for the other halls (not Hall 14), and the paths inside Hall 1. From photos 10 to 13: front gate, SIS room, round garden, canteen, hall office (`js/explore/gates.js`), and SIS rooms at the other gates. The rest waits for photos |
| 11 | Real campus sound | Needs recordings | | |
| 12 | Final polish | Waiting | | |

**Real photos:** read `reference/NOTES.md` (open questions: `reference/DOUBTS.md`) before every task and compare with the pictures in `reference/photos/`.

## Rules for every task

1. **Speed.** Target laptop: Vivobook 15, i5-12500H, Iris Xe, no graphics card. Aim for 50 fps or more while walking and cycling at 1366x768. Always report fps together with `__api.sharp.k` (picture sharpness, 0.75 to 1), because the game lowers sharpness to hold its speed. Compare before and after back to back, with other heavy programs closed.
2. **Same game.** Controls, the 35 places, cycling, collisions, minimap and the map view must work as before. Street-level looks are gated by `EX.uEx` (0 map, 1 walking).
3. **Same pictures.** Use the fixed viewpoints made in Task 1, before and after. Look at them and compare with a real photo. Fix the worst thing, then look again, at least three rounds.
4. **Code rules.** No build step. three.js stays at 0.160. All files listed in `index.html` run as one program, so top-level names must be unique, and a changed file needs its `?v=` bumped. Keep each file's line endings.
5. **Downloads.** Only CC0 material (Poly Haven, ambientCG), 1k JPG, stored in `assets/` and listed with its source in `assets/SOURCES.md`. Whole game: 25 MB of assets at most. If a file fails to load, the current look must remain.
6. **Real campus.** No invented logos, and no real people's names or faces. Where the real look is unknown, keep it plain and list it as a guess.
7. **Git.** Commit only when Aman says so. Never push to `upstream`.

## The tasks

Numbers in brackets are ideas from `make_it_realistic.txt`. "Ours" marks what this plan adds.

### 1. Light, shadows and colour (1, 2, 7, 18, 38, 87)
- **Why first:** every later material is judged under this light. Today the picture is too bright and flat: average brightness 0.59 in the walking view, where the guide suggests 0.35 to 0.50 by day.
- **Do:** darker, believable exposure; real dark areas; duller greens; finer shadows near the player that start at the feet; soft contact shade under trees, cars, walls and people; gentle film colour; haze that separates distances.
- **Ours:** a repeatable test script with fixed viewpoints, brightness and fps.
- **Done when:** objects sit on the ground instead of floating, and each view has a clear bright and dark side.

### 2. Ground: roads, paths, grass (21, 23, 27, 31, 38)
- **Why:** it fills about half of the screen, and the photos show it is far from the real campus.
- **Speed first:** the game runs at about 45 fps with sharpness 0.75, so there is nothing to spare. The ground is drawn in many stacked layers (ground, hall grounds, parks, paving, kerbs, roads), each fully shaded and mostly hidden by the next. Save time there before adding anything.
- **Roads (photos 04, 06):** pale grey worn asphalt, white line along the edges, short yellowish dashes in the middle, rough broken edge, concrete gutter, low kerb.
- **Footpaths (04, 06):** six-sided paving blocks, grey with some reddish ones, sunk and dusty in places. Not beside every road.
- **Blue cycle track (05):** worn blue paint with grey showing through, yellow dashes, white edges. Only where Aman confirms it.
- **Grass (01, 02):** dry grey-brown in winter with bare soil and some litter of leaves, bright green in monsoon, tied to the existing seasons.
- **Courts (07):** the other 14 basketball courts painted like Hall 1's.
- **Done when:** the cycling view can stand beside photo 04, no two 20 m pieces look the same, the grass has no hard border, and fps and sharpness are no worse than before.

### 3. Walls and windows (31, 38, 45, 54)
- **From the photos (01, 02):** hall brick is deep maroon in tall panels inside a cream frame, windows set back with dark grilles. Halls 12 and newer look different. Boundary walls for the other halls, once their gates are known.
- **Speed first:** split walls, roofs and `solids` into tiles. Also find out why normal play gives about 44 fps in every view at sharpness 0.75, while the same views reach 65 to 90 without the frame limit at sharpness 1.
- **Also wrong in the pictures of 2027-01-01:** the library's ground floor glass and L20's windows are flat blue sheets, and the boundary wall bricks are too bright and too evenly outlined next to photo 08.
- **Do:** scanned brick, plaster and concrete on all campus buildings; rain streaks and dust where they really collect; windows set into the wall with frames and grilles; dark rooms behind the glass, some lit in the evening.
- **Done when:** a brick is brick-sized beside a person, and windows have depth when you walk past.

### 4. Building details (54, 57, part of 53)
- **Do:** detail added only near the player: balcony railings, sunshades, downpipes, AC units, window coolers, roof water tanks, tube lights, notice boards, doors.
- **Ours:** clothes drying on hall balconies, chairs outside rooms, slippers by doors.
- **Done when:** a hall looks lived in, and the skyline is no longer a flat line.

### 5. Trees, plants and hall gardens (5, 25, 26, 28)
- **From Aman (2027-01-01):** mango is the main tree inside halls, and safeda (tall, white trunk) is very common. Keep other kinds too. Every hall must have decorated gardens with many kinds of flowers, in front of the hall, inside its boundary, where nobody walks. Exact places get corrected later.
- **Do:** better crowns and bark; light glowing through leaves; bushes and weeds along walls and fences; softer change from near to far trees.
- **Ours:** the kinds seen on a north Indian campus (neem, ashoka, gulmohar, amaltas, peepal), to be checked against photos.
- **From the photos (04):** crowns meet over the road. Ours stand apart and many are narrow cones. Pale yellow and bright red trees near Hall 1 look wrong in winter, and leaves near the camera turn into visible dots.
- **Speed:** near trees and grass are our most expensive part, so this task must not cost more than today.
- **Done when:** you can name the tree, and sky shows through its crown.

### 6. People (37, 61, 62, 64)
- **Do:** better body shape, cloth folds, hair and simple faces; a walk with weight and no sliding feet; your own character in most detail, the crowd in less.
- **Ours:** Indian student clothes (hoodies, kurtas, jeans, slippers), winter shawls and caps, umbrellas in rain, earphones, phones in hand.
- **Done when:** from behind, at small size, it looks like a student, and no two nearby move alike.

### 7. Animals, birds and camera (67, 69, 84, 85, 83, 98)
- **From Aman (2027-01-02):** animals and birds must be realistic: real body shape, fur and feathers, a layered skeleton, secondary movement, natural behaviour.
- **Kinds:** peafowl, campus dogs, palm squirrels, crows, mynas, pigeons, parakeets, egrets, black kites. Few and good, not many. Monkeys and nilgai also live on the campus, but come later if at all.
- **Do:** a camera that follows with a little softness, slightly longer lens outdoors, lean in bends, small bumps, a light sense of speed on the cycle. No motion blur.
- **Done when:** it feels held by a person and nobody feels sick.

### 8. Campus life and street details (53, 55, 59, 67, 97)
- **Do:** signboards, benches, dustbins, bollards, drain covers, fences that are not perfect; a few moving autos, scooters and cars.
- **Ours:** a chai and shake counter with people around it, cycle stands with sheds.
- **Done when:** something moves in every still view.

### 9. Rain, puddles and night (9, 16, 17, 41, 73, 86)
- **Do:** wet roads with puddles that reflect sky and lamps, rings from drops, distant lightning; at night pools of warm light, lit hall windows, and a cycle lamp.
- **How:** a cheap reflection of sky and lamps, not full screen reflections.
- **Done when:** a wet evening on 5th Avenue is the best screenshot in the game.

### 10. Hall 1 from real photos
- **Needs:** 15 to 20 photos: entrance, gate, both long sides, corridor, courtyard, stairs, mess, cycle stand, signboard, road outside, and close shots of brick, wall and window.
- **Done when:** Aman's wingmates recognise it without the label.

### 11. Real campus sound (92, 94, 95, 97)
- **Needs:** phone recordings: early morning outside Hall 1, mess at dinner, 5th Avenue in the evening, a cycle ride, footsteps.
- **Done when:** the made-up sounds that feel fake are gone.

### 12. Final polish (88, 89, 90, 100)
- **Do:** a slow moving camera behind the start screen, calm text on screen, a last colour pass, photo mode, speed check on a friend's laptop.

## Left out, and why

| Idea | Reason |
|---|---|
| The file's ready-made camera kit (`Look`, 81) | Needs a newer three.js than ours, and adds 16-step light shafts, 12-sample shading and 52-step reflections. Too heavy without a graphics card. We take the ideas and build light versions |
| Photographed sky (11) | One photo has one fixed sun, so it would break our real time of day and seasons |
| Its `person` and `car` models | Too detailed for about 100 people and 148 cars. We improve our own |
| Real mirrors, real glass (44, 48) | High cost, little of it on campus |
| Strong blur and depth of field (82, 83) | Hides the campus and costs speed |
| Mountains, cliffs, sea, rivers, snow, space (10, 15, 22, 29, 36, 43, 46, 50) | Kanpur has none |
| Torch, horror, zombies, creatures, castles, fire, sparks, engines (3, 8, 13, 58, 63, 66, 77 to 79, 99) | Wrong mood |
| One single HTML file | We already share the game by link |
