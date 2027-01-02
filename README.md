# IITK Explorer

Explore the IIT Kanpur campus on foot or by cycle, in your browser. Students walk, chat and cycle around you, and there are 35 places to find, from Hall 1 to the Flight Lab.

| Key | What it does |
| --- | --- |
| W A S D, mouse | Move and look around |
| Shift | Run, or pedal faster |
| Space | A short boost on the cycle (ready again 8 seconds later) |
| E | Get on or off your cycle |
| F | Ring the bell |
| V | Switch between seeing yourself and first person |
| J | Places you have found |
| Tab | Open the map, and come back |
| M | Sound on or off |
| Esc | Free the mouse |

The explorer code is in `js/explore/`.

## Playing with friends (trial)

Up to 20 people can share one campus: press **Play with friends**, type a nickname and send the link. You see each other walk and cycle, and friends are blue dots on the small map.

| Key | What it does |
| --- | --- |
| H | Wave |
| 1 to 6 | Hi! · Come here · Follow me · Wait for me · Race? · Nice one! |
| G | Go to a friend (press again for the next one) |
| I | Copy the invite link |

It needs a small server (`server/worker.js`), which GitHub Pages does not have, so on the live site the button stays hidden. Both commands need [Node.js](https://nodejs.org) and serve the game together with the rooms:

```bash
npx wrangler dev       # on your own laptop, no account: open http://localhost:8787 in two windows side by side
npx wrangler deploy    # on the internet, with a free Cloudflare account: prints the address to send to friends
```

The number of milliseconds beside "2 here" is the time a message takes to the server and back. To test the speed of a laptop with 19 pretend friends, add `?fake=19` to the address (works without the server too).

Students, autos and games are not shared: each laptop has its own. Only the nickname, the look and the place in the game are sent, and nothing is stored.

---

# The map: IIT Kanpur in 3D

A hand-built 3D model of the IIT Kanpur campus that you can explore, search and find your way around, right in the browser.

**Live:** https://amankumarsingh23.github.io/iitk-explorer/

![IIT Kanpur in 3D](preview.jpg)

Halls, lecture halls, the OAT, the main gate, cafés, shops and other landmarks are modelled from real photos and campus videos, with matching colours, signboards, entrances and even the street lamps at night.

## Features

- **Search anything**: halls and their blocks, departments, lecture halls, canteens, cafés, shops, roads and landmarks, by their real names or the short ones people use (CC, L20, CCD, MT, H12, ESB2…).
- **Directions from anywhere to anywhere**: pick a From and a To (or use your location) to get the walking route with distance and time.
- **Walk the route**: *Start* follows you live with GPS, turn by turn; *Preview* plays the walk so you can see it first.
- **Useful spots**: cycle repair, drinking water, toilets, ATMs and banks, photocopy, laundry, pharmacy, salons, post office, cycle parking, EV charging and lecture halls, each highlighted on the map with a list of the nearest ones.
- **Walk mode**: drop down to street level and stroll around campus.
- **Day and night**: the sun, shadows and seasons follow the real time in Kanpur; at night windows and street lamps light up.
- **2D map and angle lock**: switch to a flat map, or lock the tilt to zoom in easily.
- **Double-tap anywhere**: get that spot's name, coordinates and directions, and share it as a link.
- **Filters and sharing**: show only academic, hostels, food, shops, sports, health or worship, and share a link to any place or route.
- **Works on any phone**: a lighter mode switches on by itself on slower phones.

### Tips

- Tap any building or label for details.
- `/` or `Ctrl K` jumps to search, `Tab` on a result starts directions there, `Esc` closes panels.
- Try searching **water**, **atm**, **photocopy** or **cycle repair**.

## Run it locally

It's a static site with no build step. Serve the folder with any web server, for example:

```bash
python3 -m http.server 8000
```

then open http://localhost:8000. Opening `index.html` directly from disk won't work, because the browser blocks loading the code and JSON files that way.

## How the code is organised

No build step: the files are served as they are. `index.html` lists every code file (the `<link ... data-part>` lines),
and `js/main.js` downloads them all at once and runs them in that order as one program, so a function in any file can be
used from any other file.

| File | What it is |
| --- | --- |
| `index.html` | The page: panels, buttons and the list of code files |
| `css/style.css` | How the panels, labels and buttons look |
| `js/main.js` | Start-up: loads three.js, the data and the code files |
| `data/styles.json` | Building colours and which building gets which look (edit this to recolour a building) |
| `campus.json` | Campus map data: buildings, roads, paths, places and details |
| `preview.jpg` | Preview image for link sharing |

### Code files, in the order they run

| File | What it does |
| --- | --- |
| `js/core/helpers.js` | Shared helpers: random numbers, noise, geometry builder (Geo), polygon maths, ribbons, discs, dashes. |
| `js/core/scene.js` | Renderer, camera, lights, sky dome, stars and moon. |
| `js/core/textures.js` | Generated textures: window grids, glow sprites, ground detail. |
| `js/world/data.js` | Map data (campus.json) and fixes on load: renamed places, Hall 12/13 layouts, which buildings get which style (from data/styles.json). |
| `js/world/ground.js` | Ground overlays, seasonal grass/leaf tint, water shaders, ground plane and map areas (parks, pitches, parking, water…). |
| `js/world/roads.js` | Roads: asphalt, kerbs, footpaths, markings, rails; road-occupancy map used to keep things off roads. |
| `js/world/buildings.js` | Generic buildings from the map data: walls with window grids, flat/hip roofs, rooftop clutter, solar panels, bushes. Colours come from data/styles.json. |
| `js/world/places.js` | Places from the map data (points + named areas) and building categories for the filter chips. |
| `js/world/solar-cars.js` | Ground solar farm and parked cars. |
| `js/world/details.js` | Shared night-glow geometry, metro viaduct, raised walkways, bridges, steps, fences, canal, bleachers, point features (gates, towers, fountains, kiosks…). |
| `js/landmarks/_kit.js` | Helpers shared by every landmark file (opens the landmarks block, which _finish.js closes). Use: edges(outline) → wall edges with .at(t,o); bx(edge,t,o,w,d,y,h,col) box on a wall; band, cols, cl (paint a wall), pane (window glass, some lit at night), q3 (quad), txt / tex / plane / signOn (signboards), BN(/name/) finds a building. |
| `js/landmarks/facades.js` | Facade details for every styled building: concrete frames, floor bands, balcony stripes, awnings. |
| `js/landmarks/library.js` | P K Kelkar Library (glass ground floor, brick upper floors, crown), the Crow sculpture, and the library forecourt (fountain channels, planters, pergolas, terraces). |
| `js/landmarks/oat-sac.js` | Open Air Theatre (stage, bowl, stage house, wings), SAC tower, Students' Activity Centre and Indoor Sports Complex, OAT/SAC boundary wall, New SAC Road lanterns and gate board. |
| `js/landmarks/pronite.js` | Pronite ground: brick stage, fest bunting, light towers and entry arch. |
| `js/landmarks/shops-food.js` | Shops and food spots: Mama Mio, MT market stall, Starbucks & Subway, CC canteen, Cafe Coffee Day, Old Shopping Complex, ATM kiosk, Divyam Naturals. |
| `js/landmarks/services.js` | Health Centre, CMHW and the post office. |
| `js/landmarks/academic.js` | Academic buildings: IME domes, DJAC, Non Core Labs, Rajeev Motwani, CSE (KD), Tutorial Block, Wind Tunnel, Cessna at the Flight Lab, IITK Motorsports. |
| `js/landmarks/lecture-halls.js` | Old Lecture Hall Complex (L1–L15) and its sign, L20 (New Lecture Hall Complex) and the old stage on its lawn. |
| `js/landmarks/mandir.js` | LHC Mandir. |
| `js/landmarks/gates.js` | Main gate (walls, truss sign, guard hut), Kendriya Vidyalaya gate, Kargil Chowk. |
| `js/landmarks/halls.js` | Hostels: hall facades and name boards, Hall 12/13 entrances, hall corridors and cycle stands, night lights on the halls, Visitor Hostel. |
| `js/landmarks/sports.js` | Swimming pool, football and hockey ground fences and floodlights. |
| `js/landmarks/_finish.js` | Builds the window glass and the signboard atlas collected by all landmark files, then closes the landmarks block. |
| `js/world/power-entrances.js` | Power towers and wires, entrance doors on the nearest building wall, lane / point / house-number labels. |
| `js/world/trees.js` | Trees (avenue rows, clumps, map trees), shaped by the occupancy map; contact-shadow overlay. |
| `js/world/lamps.js` | Street lamps along every road (plus extra plaza lamps from xLamps) and their night glow. |
| `js/core/view.js` | Post-processing (bloom), map controls and the home view. |
| `js/ui/labels.js` | Floating name labels: placement, priorities, collision. |
| `js/core/time-sky.js` | Time of day, sun, sky colours, weather and seasons; night look (window glow, dimming bright walls). |
| `js/world/weather-fx.js` | Clouds and rain. |
| `js/world/life.js` | Life: traffic, cyclists, people, car lights, birds. |
| `js/ui/walk.js` | Walk mode (first person) and its joystick. |
| `js/ui/search.js` | Search box, results, focus marker, category chips. |
| `js/ui/sky-panel.js` | Time / weather / season panel, lock angle, 2D map. |
| `js/ui/directions.js` | Directions: road graph, closed roads, route finding, route line, from/to panel. |
| `js/ui/route-walk.js` | Walking a route: live GPS and preview. |
| `js/ui/cards.js` | Place cards, opening hours, tapping and double-tapping on the map (dropped pins). |
| `js/ui/spots.js` | Useful spots layers (toilets, water, ATMs…) and "nearest X" searches. |
| `js/ui/people.js` | Professors directory, left out of this version. |
| `js/ui/my-location.js` | My location (GPS). |
| `js/ui/links.js` | Shareable links (place, directions, pins). |
| `js/ui/about-keyboard.js` | Keyboard shortcuts and the About panel. |
| `js/core/loop.js` | Automatic lite mode, the render loop, start-up, and window.__api for testing. |

### Explorer (walk mode) files

| File | What it does |
| --- | --- |
| `js/explore/surfaces.js` | Close-up texture on grass, roads, paving, brick and plaster, and window reflections. Only while walking. |
| `js/explore/lived.js` | Small things on buildings: clothes, pipes, Wi-Fi points, AC units, roof tanks, and dustbins along the roads. Only while walking and near you. |
| `js/explore/flora.js` | The kinds of trees, which kind grows where, the leaf picture and the far pictures of the trees. |
| `js/explore/gardens.js` | Hall gardens, flower beds, hedges, pots and bougainvillea. |
| `js/explore/fauna.js` | The animals: bodies, fur and feathers, skeletons and movement. |
| `js/explore/fauna-life.js` | Where the animals live and what they do. |
| `js/explore/mess.js` | The mess of every hall from the inside, and the canteens. |
| `js/explore/hall-ways.js` | Where people walk inside the halls: block corridors, covered corridors, mess. |
| `tools/hall_ways.py` | Finds and checks the ways that join corridors, messes and paths. |
| `js/explore/friends.js` | Playing together: rooms, other players, names, waves and quick messages. Its server is `server/worker.js`. |
| `js/explore/mess-life.js` | The people who eat there, and the meal times. |
| `js/explore/guests.js` | Cats, monkeys, the kingfisher, and dogs hoping for food. |
| `js/explore/small-life.js` | Butterflies, insects, nests, shoes, frogs, flood water and other small signs of life. |
| `js/explore/dogs.js` | What dogs think: when they bark, quarrels, chases, play, puppies. |
| `js/explore/fauna-view.js` | A page to look at each animal (`?fauna=1`). |
| `js/explore/camera.js` | Softness, lean and width of the view while walking and cycling. |
| `js/explore/nature.js` | Leafy trees, bushes and grass near the walker, swapped in for the simple ones. |
| `js/explore/solid.js` | What you can't walk through: walls, fences, trees, lamp posts, parked cars. |
| `js/explore/sky.js` | Clouds, fog, winter morning mist and warm low sun at street level. |
| `js/explore/sound.js` | Wind, leaves, rain, crickets, birds and footsteps, all generated in code. |
| `js/explore/wardrobe.js` | Who each person is: body, face, hair and clothes for the season, hour and rain. |
| `js/explore/people.js` | Students walking, chatting and cycling, and the parked cycles. |
| `js/explore/guards.js` | The SIS guards at the gates. |
| `js/explore/lineup.js` | Development only: 16 people side by side (`?people=1`). |
| `js/explore/cars.js` | The shape of a parked car. |
| `js/explore/game.js` | You: moving, cycling, the camera, places to find and the start screen. |
| `js/explore/hud.js` | Mouse look, minimap, and hiding labels behind buildings. |
| `css/explore.css` | How the walking screen looks. |

Starting point, walking speed and field of view are at the top of `js/ui/walk.js` (`START`, `WALK_V`, `RUN_V`, `WALK_FOV`).

### Where to change what

- **A building's colour**: `data/styles.json` → `styles`. To give a building a different look, add its name under `byName`.
- **A hand-made landmark** (OAT, library, L20, mandir, pool, gates, halls…): the matching file in `js/landmarks/`.
  Every landmark file can use the helpers set up in `js/landmarks/_kit.js` (wall edges, boxes on walls, windows, signboards).
- **Night look, sky, weather, seasons**: `js/core/time-sky.js`. **Street lamps**: `js/world/lamps.js`.
- **Search, cards, directions, double-tap**: `js/ui/`.
- **A new file**: add a `<link rel="preload" ... data-part>` line for it in `index.html`, in the place where it should run.
- After changing a file, browsers may keep the old copy for up to 10 minutes. To make everyone get it at once, change the
  `?v=` number for that file in `index.html` too.

## Credits and sources

- Building outlines, roads and footpaths start from © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL), then corrected and detailed by hand.
- 3D rendering with [three.js](https://threejs.org).

This is a student project and isn't an official IIT Kanpur map.

## Something off?

Spotted a building in the wrong place, a missing shop or a wrong colour? Open an issue on this repo and it'll be fixed in the next update.
