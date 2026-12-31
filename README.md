# Games
Games I'm vibe coding with Gemini and other LLMs.

## Play Now
Visit the arcade: [https://zack0liver.github.io/games/](https://zack0liver.github.io/games/)
Drag a cartridge into the console (or tap one) to play.

## Arcade sign-in and shared leaderboard
Friends can join with an invite link texted to a parent. Each kid picks one
arcade name, which a grown-up approves, and their scores go on one shared
board across every device. No email needed. Guests can still play everything
and keep a personal best on their own device. It's switched off until the
small server in [`arcade-server/`](arcade-server/README.md) is set up; that
guide has the free, no-credit-card steps.

## Phone or computer
The arcade menu shows a phone icon, a computer icon or both next to each game.
On a device a game isn't set up for, its row is greyed out and says why, and it
takes a second press to open. When you add a game to `GAMES` in `index.html`,
set `plays` to `'both'`, `'computer'` or `'phone'`. Today every game is marked
`'both'` except **Tank Wars**, which is built for a computer, and
**Asteroids: Duel**, which needs a keyboard.

## Available Games

1. **Asteroids - Jungle Aces**  
   Direct link: [https://zack0liver.github.io/games/index_asteroids_monkeys.html](https://zack0liver.github.io/games/index_asteroids_monkeys.html)  
   Blast waves of cosmic monkeys and asteroids. Shield power-ups (ported from
   the Maze Edition) drift in from time to time — grab one for a few seconds of
   invincibility that lets you fly straight through rocks and monkeys to smash
   them.

2. **Galaga Style Game v1**  
   Direct link: [https://zack0liver.github.io/games/index_galaga_v1.html](https://zack0liver.github.io/games/index_galaga_v1.html)

3. **Asteroids - Maze Edition**  
   Direct link: [https://zack0liver.github.io/games/index_asteroids_maze.html](https://zack0liver.github.io/games/index_asteroids_maze.html)  
   Same asteroids flight controls, but each level is a vertical course: fly
   from the START pad up to the FINISH gate, bouncing off hard purple walls,
   shooting through cracked orange ones, and dodging drifting rocks. Your hull
   absorbs 3 wall bumps per life; grab a shield power-up for 5–10s of
   invulnerability (and to smash rocks). Seven progressively longer levels
   introduce L-shaped, T-shaped and mini-maze obstacles and, in the later
   stages, circular space obstacles (some shootable) to orbit around — with
   incoming rocks telegraphed by edge arrows. A couple of levels hide a
   tunnel-ring obstacle: permanently solid except one shootable orange arc —
   blast it open and fly in for a permanent ship upgrade (+1 hull, +30% size,
   fancier hull trim). Every full loop replays all seven faster and harder.
   Shots pay out with floating "+N" scores; destroy every crack in a level
   (tracked in the HUD) for a **double** level bonus, and beat the per-level
   **TIME LEFT TO BONUS** clock to bank extra points for every second left.

4. **Candy Checkers**  
   Direct link: [https://zack0liver.github.io/games/index_candy_checkers.html](https://zack0liver.github.io/games/index_candy_checkers.html)  
   Two-player pass-and-play checkers with a retro pixel-candy theme. Start at
   the **candy shop**: each player picks a candy off the shelf (gumdrop, twist,
   peppermint, jawbreaker or lollipop) and a flavor color, rendered as chunky
   pixel-art pieces; reaching the far row crowns your candy with a king's crown.
   Captures are **optional** — jump if you like, but you're never forced to —
   and after a jump you may keep chaining or hit **END TURN** to stop. Move
   pieces by tap-to-select-tap-to-move or by dragging them. Each player has
   their own move-hints toggle, captured candies pile into side trays, and
   generated retro sound effects crunch on every capture (with a bonus jingle
   for taking a king) — all mutable and remembered between visits.

5. **Tank Wars**  
   Direct link: [https://zack0liver.github.io/games/index_tank_wars.html](https://zack0liver.github.io/games/index_tank_wars.html)  
   A turn-based artillery duel for 2-4 players (any mix of humans passing the
   device and CPU opponents at three difficulties), rendered in a monochrome
   green-phosphor CRT style. Set your turret angle with the arrows, hold fire
   to charge a power meter, and let go to lob a shell across destructible
   terrain that craters on impact — ten battlefields (Hills, Beach, Mountains,
   Canyon, Sky Island, Clouds, Tree Canopy, Volcano, Moonscape, City) each
   have their own shape and look, with Sky Island, Clouds, and Tree Canopy
   built from floating platforms over a bottomless void (grassy rock islands
   with waterfalls, puffy cumulus clouds, and leafy treetops on tall trunks).
   The platforms really float: shells fly underneath them, and enough hits in
   one spot blast a hole clean through. Drive off the edge or fall through a
   hole and you're knocked back to your spawn point (or the nearest ground
   still standing) and lose half your health, rather than dying outright. Wind pushes
   every shot off course, and captures are earned three ways: two power-ups
   granted per player each round, a bonus for landing a perfect direct hit with the
   standard shell, and crates scattered across the map that arm whoever
   shoots them. Twin Turret, Triple Shot, Big Blast, Digger and Shrapnel
   (which bursts into a fan of fragments) shells add variety on top of the
   standard round. Each blast has a hard inner core that carves land and
   deals a big hit, plus a wider outer ring that grazes for less. Between
   shots you can **drive** your tank (a per-round fuel budget worth about a
   full screen, with steep climbs costing extra), raise a one-per-round
   **shield** that soaks a hit, and aim a full **360°** — even straight
   down to blow a pit beneath yourself. The **Mega Cannon Bomb** starts
   each round locked 🔒 until one of your shots damages an enemy, and its
   wide **fallout** cloud only hurts the shooter: get caught in your own
   fallout and you lose a shield (raised or spare) and 15 health, while
   everyone else pulls on a gas mask. No more driving up, shielding, and
   Mega-ing at point blank. The power meter marks your last
   shot's strength for reference. Play to a best-of series and watch the
   score climb in the HUD.

6. **Snake Duel**  
   Direct link: [https://zack0liver.github.io/games/index_snake_duel.html](https://zack0liver.github.io/games/index_snake_duel.html)  
   Two snakes share one arena in a green-phosphor CRT style: grow by eating
   pellets and box your rival into a wall, their tail, or your own. Last snake
   slithering wins the round; play a best-of series. Play two humans on one
   device (P1 on WASD, P2 on the arrow keys — or each player swipes their half
   of a phone screen) or take on a CPU snake at three difficulties. There's
   also a **solo survival mode**: one snake, endless, chasing a saved high
   score — every few pellets you level up and the arena grows more obstacle
   blocks to weave around, with the speed creeping up each level. Pick your
   speed (Chill / Normal / Fast) and whether the walls are solid or wrap
   around the edges, with settings remembered between visits.

7. **Neon Breakout**  
   Direct link: [https://zack0liver.github.io/games/index_neon_breakout.html](https://zack0liver.github.io/games/index_neon_breakout.html)  
   A single-player brick breaker drenched in neon glow. Bounce the ball off
   your paddle to smash rows of glowing bricks — tougher multi-hit bricks show
   up as you climb the levels, which get taller and busier each time. Every
   3rd level is a **designed pattern** (diamond, smiley, zigzag, heart,
   fortress) with a bigger clear bonus; pulsing **red-orange bricks explode** and
   chain-detonate their neighbors, and from level 6 silver **steel bricks**
   form indestructible walls to route around. Chain brick hits without
   touching the paddle to build a **combo multiplier** (up to x8, with
   rising-pitch sounds and floating score popups). Broken bricks sometimes
   drop power-ups you catch with the paddle: wide paddle, multiball,
   **5-ball frenzy**, slow ball, paddle laser, extra lives, and the
   **powerball** — 5–10 seconds where the ball plows straight through
   everything but steel. From level 11, watch for red-ringed **hazard
   drops** (shrunk paddle, sped-up ball) — dodging is part of the game. Move
   with the mouse or arrow keys (drag on touch), Space to launch and to fire
   the laser. Three lives, four difficulties (casual to **extreme**), and a
   saved high score to chase.

8. **Grandpappy is Unhappy**  
   Direct link: [https://zack0liver.github.io/games/index_grandpappy_unhappy.html](https://zack0liver.github.io/games/index_grandpappy_unhappy.html)  
   A Frogger/Crossy-Road-style hopper. Grandpappy is grumpy because he's
   lost his glasses, cane, molasses, prune juice — and his way back to bed.
   Hop him through **five levels of three randomized crossings each** (lane
   layouts, obstacle types, speeds, directions and gaps reroll every
   crossing), each level ending in a prize he keeps wearing or carrying, and
   each with its own signature twist: **Grocery Store** (runaway carts,
   melons and forklifts, plus slippery wet-floor tiles that skid you an
   extra hop), **Main Street** (traffic from motorcycles to a school bus,
   with a honking telegraph before the fast lane strikes), **Mountain
   Trail** (boulders and bears, then log-and-canoe river hopping where some
   logs bubble and sink beneath you), **Retirement Home** (mobility
   scooters, rogue wheelchairs and jello carts, with bingo balls that
   arc-bounce down their lanes — sneak under them mid-bounce), and the
   finale, **Grandpappy's Dream** (chomping dentures, alarm clocks and
   garden gnomes, a pillow-and-sheep river, and a UFO that periodically
   sweeps a telegraphed abduction beam across a lane). Crossy-Road-feel
   tweened hops with input buffering, near-miss bonuses, floating score
   popups, a per-crossing countdown, a no-death "spry bonus," and three
   difficulties (casual/normal/hard) with score multipliers. Clear all five
   levels and a giant pixel face flashes **GRANDPAPPY IS HAPPY!** Three
   lives and a saved high score.

9. **Asteroids: Duel**  
   Direct link: [https://zack0liver.github.io/games/index_asteroids_duel.html](https://zack0liver.github.io/games/index_asteroids_duel.html)  
   A local 2-player dogfight in a fully visible wide arena, built on the Maze
   Edition's ship physics. Players spawn on opposite ends with an
   indestructible base beacon behind them; standard shots deal 10 damage
   (100 health each), while a chargeable **bazooka** pickup (hold fire 0-1.5s,
   release to launch) deals 20-40 and splashes a 60px radius — including onto
   the shooter. A **shield** pickup cuts incoming damage to a tenth for 8s;
   **rapid fire**, a **health pack**, a **speed boost**, and a **ghost** that
   phases through obstacles (but not shots) round out the drifting pickups.
   Land 10 cumulative hits on your opponent's beacon (tracked with pips) for
   a repeatable +25 health comeback bonus. Choose from 5 mirrored arenas
   (Open Field, Corridors, Fortress, The Ring, Scrapyard), a time limit, and
   ship colors before each match; a tie at the buzzer triggers **sudden
   death** — next hit wins. P1 uses WASD + Space, P2 uses the arrow keys +
   Enter.
   Pick a **mode** before each match. A knockout wins in every mode; the
   other three add an objective as a second way to win:
   - **Classic**: as above.
   - **Capture the Flag**: grab the enemy flag off their beacon and carry it
     to yours while your own flag is home. Carriers fly a little slower, and
     a hit from the opponent drops the flag (a shield protects it). Touch your
     own dropped flag to send it home; untouched flags return after 12s.
     First to 3 captures.
   - **King of the Hill**: bank time inside a drifting mid-field hill, but
     only while you're in it alone. First to 30 seconds.
   - **Ring Race**: numbered rings appear one at a time in open space; first
     through scores. First to 7 rings.
   A tie at the buzzer in these modes goes to sudden death: the next hit, or
   the next capture / ring / second on the hill, wins.

10. **Asteroids: Gauntlet**  
   Direct link: [https://zack0liver.github.io/games/index_asteroids_gauntlet.html](https://zack0liver.github.io/games/index_asteroids_gauntlet.html)  
   A single-player, 20-level time-trial gauntlet built on the Duel ship
   physics, weapons and pickups. Every level is one screen with a **countdown
   timer** and gold/silver/bronze **medals** for finishing fast — you get 3
   hull per attempt and 3 lives per run, straight through to a combined
   finale. Objectives rotate: shoot all the **beacons**, break every cracked
   obstacle, thread a moving **maze** to the gate, destroy **laser turrets**
   (sweep, tracking and burst-fire), collect cyan cores through a **storm** of
   cursed pickups (reverse steering, engine stall, powerup drain), and
   **brick-breaker** levels that carve Neon Breakout pattern grids (SMILEY,
   FORTRESS, explosive-chain DIAMOND) with your guns — the bazooka clears
   clusters. Score comes from time remaining plus medal and no-damage bonuses
   and lands on the shared arcade leaderboard. PC: WASD/Arrows to fly, SPACE
   to fire; mobile: drag to steer, second finger to auto-fire.

11. **Shred Zeppelin**  
   Direct link: [https://zack0liver.github.io/games/index_shred_zeppelin.html](https://zack0liver.github.io/games/index_shred_zeppelin.html)  
   A downhill ski **time trial** in a soft, modern cartoon style. Race nine
   levels against the clock: Snow Slopes, Wilderness (meadow and dirt patches
   slow you down), Sand Dunes (cacti, tumbleweeds, sandstorms), Lava Mountain
   (jump the lava rivers or find a rock bridge), Clouds (leap the gaps, don't
   ski off the edge), **Stairway to Heaven** (jump each step in rhythm for a
   speed boost), slippery Ice, a **Marshmallow Run** bonus round that takes
   time off your total, and the finale on top of the **Shred Zeppelin**
   airship itself, with propeller gusts. Every level has its own cast of
   obstacles (bear cubs and rolling logs in the wilderness, vultures and beach
   balls in the dunes, baby dragons and s'mores on the lava, cloud sheep and
   kites in the sky, harps and cherubs on the stairway, penguins and seal pups
   on the ice, crates and a stowaway kitten on the zeppelin), shown on each
   level's intro card. Soft hits (flags, bushes, ditches,
   owls, toddlers, snowballs) add a second or two and slow you down; hard hits
   (trees, rocks and their biome cousins) add 5 s and stop you dead, and
   bumping the crawling baby costs 8 s. Gates and tricks take time off. An
   avalanche, sand slide, lava flow, storm or yeti (once you're past 2,000 m)
   chases you: in **Full Throttle** getting caught ends the run, in **Whole
   Lotta Lives** it costs 10 s. PC: arrows to steer, ↓ to tuck, SPACE to
   jump, X for tricks; phones: tilt to steer (or hold either side of the
   screen) with on-screen Tuck / Trick / Jump. Your fastest full run goes on
   the arcade leaderboard, ranked by time. Three ways to ride: **Mega Run**
   (all nine levels back to back, for the leaderboard), **Pick a Level**
   (jump straight into any level and chase your best time there) and
   **Slalom Challenge** (30 gates on any of the nine slopes, no chasers;
   missing a gate costs +3 s). Gates are wide and touching a pole is free;
   slick patches (ice, mud, sand, lava, oil...) are their own spinning spots.
   Every level hides one **golden snowflake** off the main line (−15 s, and the
   game remembers which secrets you've found), and the slope reacts to you:
   sheep scatter, penguins toboggan away, balloons pop, kites tug, baby
   dragons hiccup smoke, the stowaway kitten chases your tracks, harps play a
   chord, geysers rumble before they erupt, and thin ice cracks behind you.
   Every level has its own look for the skier (beanie, sun hat, heat suit,
   propeller cap, halo, scarf and earmuffs, party hat, aviator cap), a
   landmark or two off the main line (snowman family, smoking log cabin, oasis
   with a camel caravan, a snoring dragon, cloud castle, cherub choir, igloo,
   gingerbread house, the zeppelin's waving captain), background life
   (snowfall, deer and butterflies, aurora, gumdrop rain, spinning
   propellers) and a postcard on its intro card. Set a best time and your
   **ghost** skis with you on the next attempt.

12. **Hedgehog Havoc**  
   Direct link: [https://zack0liver.github.io/games/index_hedgehog_havoc.html](https://zack0liver.github.io/games/index_hedgehog_havoc.html)  
   A turn-based team artillery brawl between two crews of pirate hedgehogs
   (Red Quills vs Blue Bristles, 3-5 each), fought over one big hand-built,
   fully destructible battlefield. There are three to pick from on the setup
   screen (or RANDOM): **Skull Rock Cove**, A striped lighthouse with a
   sweeping beam on the western cliff (with a cave and a sealed treasure
   pocket), a grassy valley, the giant Skull Rock with glowing eye sockets and
   a tunnel through its teeth, a floating crystal island and stepping stones
   overhead, a palm meadow and beach, and the wreck of *The Prickly*: a
   pirate ship with a crow's nest, a torn sail, and a gold-filled hold
   under a broken deck. **Prairie Burrows** is rolling grassland over two
   networks of prairie-dog tunnels (ramps down from the surface, deep
   chambers with treasure and powder kegs, and shafts down through a red
   mesa and butte), with a windmill, a red barn with a hay loft, and a rope
   bridge over a creek canyon. **Lunar Outpost** has half gravity (jumps go
   twice as high and blasts fling hogs much further): a grey moon with
   craters, a lava tube and a dome base, a red planet with a space shuttle
   on its launch pad, a second shuttle floating in the middle with its
   cargo bay open, a little moon up top and asteroids to hop across. Fall
   off and you drift into the void. Every shot carves the terrain pixel by pixel, and
   anything that falls in the sea is out. Hedgehogs curl into spiky balls
   when they get blasted or take a big fall. On your turn walk, jump or
   backflip (tap for a hop, hold for a big leap), aim, and hold to charge.
   A **MOVE bar** shows how much walking you have left this turn (jumps use
   some; you can run freely after firing) and a **POWER bar** shows your
   charge with a tick at your last power. Weapons: Rocket (rides the wind), Grenade
   (bouncy, 1-5 s fuse), Cluster Bomb, two-shot pellet Shotgun (brutal up close), Bonk Hammer,
   **Spike Roll** (curl up and bowl over anyone in your path), Dynamite,
   Mines (thrown like a grenade; they arm after 2.5 s and go off when
   anyone comes near, so lob one beside an enemy or guard a doorway), a **Rolling Apple** that hops walls (detonate it any time), Air
   Strike (a hedgehog biplane drops five missiles), Teleport (one per team
   per match) and Jetpack (lands itself when you touch down, or press JUMP
   to switch it off).
   After firing you get a few seconds to run. Powder kegs chain
   explosions, parachute crates bring health and weapons, two treasure
   chests are hidden in the level, and from round 10 the tide rises until
   someone wins. **Instant replay**: a shot that knocks out two or more
   enemies, or does 60+ damage, plays again in slow motion, starting from
   the shooter's side and following the shot, with a DOUBLE/TRIPLE/QUAD KILL
   or BIG HIT caption (SKIP REPLAY button, or SPACE / ENTER / ESC).
   Play 1P vs a CPU (easy/normal/hard), 2P pass-and-play, or watch CPU vs
   CPU. **Match options** (fold-out on the setup screen, saved between
   visits): supply crates off/few/normal/lots, the tide starting at round
   5, 10 or 15 or never, and each crew's starting ammo (0-3 or unlimited)
   for every limited weapon: cluster bombs, dynamite, mines, apples, air
   strikes, teleports and jetpacks. The victory screen shows each crew's
   totals plus **match awards**: MVP (damage plus 50 per knockout), most
   damage, longest shot (in metres, from where the shooter stood to the
   hedgehog hit) and most drowned. PC: arrows to walk/aim, SPACE fire, ENTER jump,
   BACKSPACE backflip, TAB weapons, R Spike Roll, F fuse; drag to look
   around, wheel to zoom, Z for the whole-island view, click the minimap to
   look there. The camera pulls back on its own for long shots and air
   strikes. Aiming help: a dotted line and outlined crosshair with the angle
   shown, a dotted preview of the shot's opening arc (wind included, red ×
   if it would hit something early), the power % while charging plus your
   last power, a faint ghost of your team's last shot, tap-to-nudge and
   SHIFT fine aim, and drag from your hedgehog to point the aim (great on
   phones). Phones get on-screen buttons, drag to pan and
   pinch to zoom. A **Controls** screen lists every key and touch button
   (CONTROLS on the setup screen or pause menu, the ? button, or H).  
   **Practice Range** (button on the setup screen) has two drills with
   unlimited ammo, on whichever level is picked on the setup screen.
   *Target Practice*: ten classic red-and-white bullseye targets placed
   above and below you (on Skull Rock Cove: in the cave behind you, down in
   the valley, on the stepping stones, way up on the crystal island, on a
   floating balloon, and far off on the beach; Prairie Burrows and Lunar
   Outpost have their own sets, from the hay loft and a burrow tunnel to the
   shuttle's cargo bay and the launch pad). Rings score 10-50, your last
   shot leaves a dotted trail labelled with its angle and power, and you can
   switch the wind between calm, light, strong and random to learn how it
   bends rockets. *Take Cover*: pirate Captain Thorne fires at you after a
   countdown (a rocket, then a grenade, then an air strike; on the Cove he
   fires from the crystal island and the shipwreck's crow's nest), and you
   have to find a hiding spot each time. Each level's tips point at its own
   cover: the Skull Rock tunnel and cliff cave, the prairie-dog burrows, or
   the shuttle's cargo bay and the moon's lava tube. He aims with the real game physics, so standing
   in the open always gets you hit.

13. **Last Floe Standing**  
   Direct link: [https://zack0liver.github.io/games/index_last_floe.html](https://zack0liver.github.io/games/index_last_floe.html)  
   A one-thumb penguin survival game on breaking ice, drawn like a block
   print. Drag anywhere to waddle and tap to hop a gap (a second finger hops
   mid-drag). Find stray chicks, who follow in a line, and lead enough of them
   to the **igloo** to open its door and reach the next floe (lights over the
   igloo show how many it still wants). Every chick is a **spare life**: if
   the leader goes in, the next one takes over, but a longer line wears the ice
   faster. The ice shows its state: thin cracks are wear, orange is weak, and
   **glowing red is about to break**. Each floe starts at a stroll and builds to
   a run while the thermometer climbs: at -16° leopard seals burst up through
   the ice, at -11° **big cracks** can run right across the floe, and above zero nothing
   refreezes. **Orcas** patrol the water on both sides (one each, in pairs from
   floe 6), shadow you along the edge and throw themselves onto the ice, after
   a red warning, if you linger there; the middle of the floe is safe. Step on
   **slick ice** (glassy blue plates) and the whole line belly-slides at **double speed** for five
   seconds, with longer hops and half the wear on the ice. A
   **snowflake** is a hard freeze: the ice for about a screen's width around you
   refreezes and stays rock solid for eight seconds (it flickers for the last two).
   Nothing in there can crack, seals bump their heads, orcas can't strike and
   nobody falls in; it also buys 4°. The dangers arrive
   one floe at a time: small cracks on floe 1, seals from floe 2, orca strikes from
   floe 3, crevices to hop on floe 4 (six, building up to the full set by floe 12)
   and big cracks from floe 5. On the gentler floes one attack is over before
   the next begins. Each floe is a small step harder, set per layout in `EASE`
   because some layouts are harder than others. **Last three minutes** on any floe
   and you've made it: the whole floe freezes solid, attacks stop, and the igloo
   opens however many chicks you have (points for surviving stop too). **Between floes** there's an
   ice puzzle: a picture cut into 40 to 48 chunks to drag back together. Chunks that
   belong together freeze into one block, a chunk in its right place stays put, and
   finishing it sends an extra chick to the next floe (no clock, and you can skip it).
   **After every second floe** there's a slide race first: start with 7 chicks, steer
   round the holes, hop the cracks and reach the flags before the melting ice takes
   them from the back of the line. Losing a race never ends the game. Five big
   scrolling layouts (The broad shelf, The narrows, The lagoon, Stepping stones,
   The long way round), then they return mirrored, longer and harder. Fish pay
   10 points times your line, and you can restart from the furthest floe you've
   reached. **Settings** has two more art styles, **Felt and yarn** and
   **Stained glass**, plus sound and three ways to steer. **Drag** (the default):
   drag anywhere, tap to hop. **Joystick**: a fixed stick at the bottom of the
   screen (bottom left when the phone is sideways), tap anywhere else to hop.
   **Tip**: tilt the phone, tap anywhere to hop; it levels to however you're
   holding the phone each time you start or unpause, and falls back to dragging
   if the phone has no sensor or motion access is refused. PC: arrows or WASD to move, SPACE to hop, P or
   ESC to pause. Scores go on the shared arcade leaderboard.

## Planned Enhancements

### Arcade-wide

- **Arcade sign-in follow-ups**: a bot check (Cloudflare Turnstile) on the
  join page if invite links ever leak; a text or email alert when a new name
  is waiting for approval; a per-game "my scores" history on the account page.

### Tank Wars

- **Void battlefield extras**: the floating battlefields now have real
  undersides and theme art. Possible next steps: gentle animation (drifting
  clouds, falling water, swaying leaves — the terrain is baked once, so this
  would be a separate overlay layer), and CPU players that deliberately
  blast a hole under an enemy instead of only aiming at the tank.

### Hedgehog Havoc

- **More levels**: Skull Rock Cove, Prairie Burrows and Lunar Outpost are
  done. Ideas for the next ones: a candy kitchen counter, a snowy mountain
  observatory, and a junkyard of giant toys, each with its own hazards.
- ✅ **Practice Range on every level** (done): both drills now run on Skull
  Rock Cove, Prairie Burrows and Lunar Outpost, each with its own targets
  and take-cover spots.
- **Grappling hook** and placeable planks for movement puzzles.
- **More than two teams** (3-4 crews) and custom team/hedgehog names.
- **More animal crews** to pick from, each with its own signature move:
  frogs (long tongue grab), penguins (belly slide), pufferfish (puff up to
  float).
- **More practice drills**: a movement course (jumps, backflips, Spike Roll
  and jetpack through rings against the clock), a Take Cover wave that
  teaches digging your own foxhole with dynamite, and range data for each
  new level as it is added.
- ✅ **Instant replay** of big hits and multi-kills (done): 2+ enemies
  knocked out or 60+ damage in one turn replays in slow motion from the
  shooter's side, with a skip button.
- ✅ **Match options on the setup screen** (done): per-weapon starting
  ammo, crate rate and when the tide starts rising, in a MATCH OPTIONS
  fold-out (turn time was already a setup option).
- **Arcade leaderboard for Target Practice** using the arcade's shared
  high-score board, so range scores can be compared between players.
- **Hats and team flags**: pick a hat per hedgehog (pirate, crown, chef,
  viking) and a flag for the crew, shown on the minimap.
- ✅ **End-of-match stats** (done): most damage, longest shot, most
  drowned, and an MVP hedgehog, as MATCH AWARDS on the victory screen.
- **Online or async play** through the arcade sign-in: take your turn,
  then your friend gets notified to take theirs.

### Galaga

- **Per-stage enemy themes**: each stage gets its own enemy color scheme and
  behavior personality (e.g. faster divers, bigger squadrons, heavier fire),
  with a themed stage banner between levels.

### Asteroids — Maze Edition

Shipped from the playtest list: 7 progressively longer levels with a per-cycle
difficulty ramp, per-life hull damage (3 wall hits) with a HUD meter,
randomized 5–10s shield power-ups (placement randomized, mildly weighted
toward the front half of each level), telegraphed any-angle asteroid
approaches, L / T / mini-maze wall shapes, circular obstacles (uniformly
purple/orange, matching the wall color convention) in the later stages, and
tunnel-ring obstacles — a permanently indestructible ring with one shootable
arc, hiding a permanent ship upgrade (+1 hull, +30% size, gold hull trim) at
the hollow center. Player-facing wording also switched from "planetoids" to
"space obstacles."

Also shipped from the second playtest list:

- **Bonus points for shooting**: rocks +100, cracked walls +50, cracked space
  obstacles +75, tunnel plugs +100, ship upgrade +250, each shown as a floating
  "+N" at the hit location with a pulse on the HUD score.
- **Full-clear bonus**: a HUD counter (`CRACKS x/y`) tracks the level's
  shootable obstacles; destroy them all before the finish for a **double**
  level bonus, called out as **FULL CLEAR!**
- **Speed / time bonus**: a per-level **TIME LEFT TO BONUS** countdown
  (top-right, flashes red under 5s). Each second left at the finish pays
  30 × cycle. The budget scales with course length in pixels (100 px/s), so
  tall phone screens get proportionally more time. *Tuning to check in
  playtesting:* budgets run ~19–43s on a laptop and ~23–51s on a phone.

- **Sector themes**: each level is drawn in one of 5 themes — Neon Nebula
  (the original purple), Deep Ocean, Acid Swamp, Frost Field and Ultraviolet.
  A theme sets the backdrop gradient, nebula haze, star tint, the page
  border glow, and the color + surface texture of hard barriers (scanlines,
  hazard hatching, icicles, dot grid). Gameplay colors stay fixed in every
  theme: cracked = orange, rocks = pink, ship = green, shields = cyan,
  upgrades = gold. The rotation shifts each cycle (7 levels over 5 themes),
  so a second lap looks different. The level banner names the sector.
  *To check in playtesting:* whether the Frost Field icicles read as
  "dangerous spikes", and whether Ultraviolet walls sit too close to the
  pink rocks.
- **Level pass**: levels 3–7 reworked so each has a clear idea and no dead
  stretches (the longest empty run is now ≤0.8 screens, from ~1 before):
  - *Elbow Room*: an extra L and a drifting bonus crack slab.
  - *Crossroads*: the last stretch forks — left lane is sealed by a tough
    crack (shoot through), right lane has a sliding door (time it).
  - *The Gauntlet*: a **crusher gate** — two slabs slide together and apart;
    wait for the opening. Plus a bonus crack slab.
  - *Asteroid Belt*: rebuilt as six staggered rock rows with drifting lanes
    and **cracked asteroids** (orange, +75). It was the easiest level; now
    skipping the cracks means threading the tightest lanes in the game.
  - *Event Horizon*: a cracked rock plugs the central lane, the crack wall's
    gap is narrower, and drifting bodies fill the back half, so the finale
    is the tightest level crossing to crossing.
  - Full clear now means something: 2–5 shootables per level (was 1–2).
  - Checked with a route analyzer on laptop, phone and narrow (300px)
    widths: every level stays passable for the upgraded (+30%) ship.
  *To check in playtesting:* the Gauntlet crusher is closed to the upgraded
  ship ~30–40% of the time on phones. Ease its swing (`amp` 0.07) if it
  feels like waiting rather than timing.
