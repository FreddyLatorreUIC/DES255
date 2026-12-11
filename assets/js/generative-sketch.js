// DES255 · Iteration 2 · Generative Patterns
// Emotion arc: HAPPY → CONTENT → FREE, drawn with one hand-drawn loop mark.
//
//   HAPPY   (burst)   : loops on rings around a hub, bigger and fuller outward, some break away; happiness words replace a few loops
//   CONTENT (cross)   : six arms (four crossing + two extra swirls) of evenly stepped loops from a hub, optionally curling (swirl);
//                       small dots spread over the page and content words that follow the curves of the swirls
//   FREE    (scatter) : loops spread with space between, opening up and lightening toward the edges
//
// This is ONE file. Paste it into a sketch's sketch.js and press Play.
// Every pattern is drawn on its own 800 x 800 px panel (change PANEL in the controls).
//
// KEYBOARD (click the canvas first)
//   1 2 3  show HAPPY / CONTENT / FREE on its own 800 x 800 canvas
//   A      show all three side by side
//   SPACE (or G)  REGENERATE: a brand-new random version (its seed number shows on screen and in the filename)
//   R  next seed (1, 2, 3 ...)        D  cycle density
//   J  cycle jitter    O  cycle openness
//   W  cycle swirl (CONTENT only)
//   N  cycle randomness: 0 = the plain pattern, 1 = organic, 2 = wilder
//   V  cycle oval range: 0 = every loop a perfect circle, higher = loops range from circles to stretched ovals
//   E  HAPPY's explosion extras: none / spark strokes and tiny specks / lots (also CONTENT's dots)
//   L  words in HAPPY and CONTENT: none / some / lots (new random placement of the words each time you change it)
//   C  color: orange / yellow / light blue, stronger the farther from the center  <->  the grayscale pencil version
//   P  spheres: shaded balls (rounder, lit from the upper left)  <->  the flat hand-drawn loops
//   U  HAPPY's hub: sketched sun / burning star  <->  the original stack of rings
//   T  start / stop the rotation animation     Y  reverse its direction     X  reset the rotation
//   B  HAPPY and FREE: rows turn at different speeds  <->  the whole pattern turns together
//   <- ->  step to the previous / next pattern (same fade as 1 2 3)
//   H  mouse interaction on / off: loops are pushed away by the mouse, then settle back (each pattern in its own way)
//   K  cycle how different the rows' speeds are (HAPPY and FREE)
//   [ ]  slower / faster (the pattern on screen, or all three in the A view)     0  back to the starting speed
//   S  save PNG (clean image, no captions; filename records the settings)

// =====================================================================
//  CONTROLS: everything you can change lives in this block.
//  Edit a number, press Play, compare the result with the last one.
// =====================================================================

// ---- 1. Keyboard dials: the levels the keys cycle through (shared by all patterns) ----
const DENSITY  = [0.6, 1, 1.5];   // D: multiplies how many loops there are
const JITTER   = [0.4, 1, 2];     // J: how loose and wobbly the placement is (in FREE: size range)
const OPENNESS = [0, 1, 2];       // O: 0 = closed loops, higher = loops open into arcs
const SWIRL    = [0, 1.5, 3];     // W: how far CONTENT's arms curl as they travel outward (radians)
const RANDOMNESS = [0, 1, 2];     // N: extra organic randomness (0 = off, so you can compare with and without)
const OVALNESS = [0, 0.5, 1];     // V: how far the oval spectrum reaches. 0 = every loop a perfect circle,
                                  //    1 = each loop is randomly anywhere from a circle up to that pattern's "ovalMax"
const WORDS = [0, 1, 1.6];        // L: how many words HAPPY and CONTENT carry (0 = none)
const SPARKLE = [0, 1, 1.6];      // E: HAPPY's explosion extras (spark strokes and tiny specks).
                                  //    0 = none, 1 = as set in the HAPPY settings, 1.6 = lots
const START_SEED = 1;              // the seed number the sketch opens with (type a seed you liked to bring it back)
let seed = START_SEED, di = 1, ji = 1, oi = 1, wi = 1, ri = 1, vi = 2, ei = 1, wl = 1;   // where each dial starts (position in its list)

// ---- 2. HAPPY settings (burst) ----
const HAPPY_SET = {
  centerY: 0.45,          // hub height on the panel (0 = top, 1 = bottom)
  hubLoops: 5,            // small rings drawn at the very center (with the sun hub on, only the first "sunCore" are kept)
  hubSizeStart: 2,        // size of the innermost hub ring
  hubSizeStep: 2.6,       // how much bigger each next hub ring is
  rings: 5,               // how many rings of loops surround the hub
  ringStart: 18,          // distance from hub to the first ring
  ringStep: 24,           // gap between one ring and the next
  loopsBase: 6,           // loops on ring 1 ...
  loopsGrowth: 4,         // ... plus this many more on every ring farther out
  sizeStart: 3,           // loop size on ring 1
  sizeGrowth: 1.3,        // loops get this much bigger on each ring
  ringTwist: 0.4,         // each ring is rotated a bit so loops don't line up in spokes
  angleJitter: 0.02,      // how far a loop can slide around its ring (scaled by the J dial)
  radiusJitter: 1.5,      // how far a loop can drift in or out of its ring (scaled by J)
  breakaway: 26,          // extra loops that break away beyond the last ring
  breakawaySize: [8, 16], // smallest and largest breakaway loop
  breakawayReach: 300,    // farthest distance a breakaway loop can land
  outerSizeVar: 0.45,     // breakaway (outer) loops differ in size by up to this fraction (0 = all alike)
  openRing: 0.1,          // how much the O dial opens ring loops
  openBreakaway: 0.15,    // how much the O dial opens breakaway loops
  inkHub: 20,      wHub: 1.3,        // ink darkness (0 = black, 255 = white) and line thickness
  inkRing: 40,     wRing: 1.2,
  inkBreakaway: 45, wBreakaway: 1.4,
  // --- randomness (all scaled by the N dial; 0 turns them off) ---
  hubDrift: 20,           // the whole burst can sit this far off-center
  lopsided: 0.3,          // rings bulge and dent so the burst is blobby, not a perfect circle
  sizeVar: 0.25,          // loops differ in size by up to about this fraction
  pressureInk: 25,        // like pencil pressure: some loops are darker, some lighter
  pressureW: 0.3,         // ... and some lines are thicker, some thinner
  gapThreshold: 0.66,     // loops go missing where the noise passes this level (higher = fewer gaps)
  lobeStrength: 0.45,     // breakaway loops gather into two bursts instead of spreading evenly
  // --- oval spectrum (scaled by the V dial; each loop picks its own roundness at random) ---
  ovalMax: 0.9,           // the most stretched a loop can get (0 = always round; 0.9 = up to about 1.9 times longer than wide)
  ovalBias: 1.3,          // 1 = even mix of rounds and ovals; higher = mostly round with a few long ovals; below 1 = mostly ovals
  ovalAlign: 0.6,         // 0 = ovals lean any which way; 1 = every oval points outward from the hub (like sparks)
  // --- the hub as a sketched sun / burning star (press U to switch between the sun and the old ring stack) ---
  sunHub: true,           // true = sun: glowing core, a rough double corona, then rays all round
  sunRadius: 25,          // how far the longest rays reach from the center (design pixels; the first ring of loops starts near 38)
  sunCore: 3,             // how many of the hub rings stay as the glowing core
  sunRays: 24,            // how many rays: every other one is a long flickering flame, the rest are short dashes
  sunRayStart: 0.62,      // where the rays begin, as a fraction of sunRadius (the corona sits just inside)
  sunFlame: 0.16,         // how wavy the long rays are (0 = straight)
  inkSun: 22,      wSun: 1.3,        // sun ink (0 = black, 255 = white) and line thickness
  // --- explosion extras (counts scaled by density and the E dial; E = 0 removes them) ---
  // They are tucked into the gaps between loops, and each one turns with the row it sits in.
  // Sparks ignore the mouse; the specks are pushed like the loops.
  sparks: 70,             // how many spark strokes: short lines pointing straight out from the hub
  sparkLen: [6, 24],      // shortest (near the hub) and longest (far out) spark, in design pixels
  sparkRange: [26, 250],  // nearest and farthest distance from the hub a spark may sit
  sparkFarBias: 0.9,      // 0 = sparks spread evenly in distance; higher = more of them far out (the burst thins outward)
  sparkLean: 0.1,         // how far a spark can lean off pointing straight out (radians)
  sparkBend: 0.09,        // how hand-drawn (curved) each spark is (0 = ruler straight)
  inkSpark: 58,    wSpark: 1.3,   // spark ink (0 = black, 255 = white) and line thickness
  specks: 90,             // how many tiny specks (small dots and tiny open loops) sprayed over the outer area
  speckSize: [1, 2.6],    // smallest and largest speck radius
  speckRange: [90, 360],  // nearest and farthest distance from the hub a speck may land
  speckDots: 0.55,        // share of the specks that are solid dots (the rest are tiny open loops)
  inkSpeck: [45, 125],    // speck ink: darker near the hub, lighter far out
  // --- words from the emotion investigation (L dial; they turn with the image and ignore the mouse) ---
  // Each word is set in MuseoModerno Black, the heavy rounded type of the Iteration 1 poster ("CAN'T HOLD IT IN!"),
  // runs around the hub like a ring, and takes the place of the few loops under it.
  words: 14,              // how many words (each one replaces the loops it lands on)
  wordList: ['JOY', 'BURST', 'BUZZING', 'RADIATING', 'KINETIC', 'CONTAGIOUS', 'EXCITED', 'OUTWARD', 'PLAY', 'SPARK',
             'FIREWORKS', 'LAUGH', 'BRIGHT', 'DANCE', 'ENERGY', 'HOLI', 'WARM', 'UNBROKEN'],
  wordFont: 'MuseoModerno', wordWeight: 900, wordFallback: '"Arial Black", Impact, sans-serif',
  wordSize: [11, 30],     // smallest and largest word (design pixels; size and place are picked at random)
  wordSizeBias: 1.5,      // 1 = even mix of sizes; higher = mostly small words with a few big ones
  wordRange: [58, 245],   // nearest and farthest distance from the hub a word may sit
  wordTracking: 0.06,     // space between letters (fraction of the type size)
  wordTilt: 0.22,         // how far each letter can turn off the line (radians, scaled by the N dial)
  wordMaxLoops: 3,        // a word may replace at most this many loops (else it looks for another spot)
  wordReplace: true,      // true = words replace the loops under them
  wordClear: 6, wordArmClear: 0,
  inkWord: 30, wWord: 1.2,   // word ink (0 = black, 255 = white)
};

// ---- 3. CONTENT settings (cross) ----
const CONTENT_SET = {
  centerY: 0.5,           // hub height on the panel (0 = top, 1 = bottom)
  hubOuterSize: 8,        // outer ring at the hub
  hubInnerSize: 3,        // inner ring at the hub
  armAngle: 0.62,         // how far each arm tilts from horizontal (radians; 0.62 is about 35 degrees)
  extraArms: [-1.5708, 1.5708],   // MORE swirls: one extra arm per angle (radians; 0 = pointing right, 1.5708 = straight down,
                          // -1.5708 = straight up). These two make six arms in all. Use [] for the original four,
                          // or add more angles (like 0 and 3.1416) for more.
  loopsPerArm: 10,        // loops along each arm
  armStart: 20,           // distance from hub to the first loop
  armLength: 205,         // how far the arms reach beyond that
  spacingCurve: 1.4,      // 1 = even steps, higher = tight near the hub and wider spaced outward
  sizeStart: 3,           // loop size nearest the hub
  sizeGrowth: 9,          // how much bigger the loops get by the end of the arm
  armFadeAlt: 0.4,        // two arms fade fully to light; the other two fade only this much (0 to 1)
  positionWobble: 2,      // how far a loop can slip off its arm (scaled by the J dial)
  openAmount: 0.1,        // how much the O dial opens loops (more toward the arm tips)
  inkHub: 20, wHubOuter: 1.6, wHubInner: 1.4,   // ink darkness and line thickness at the hub
  inkNear: 30,            // ink at the hub end of an arm
  inkFar: 170,            // ink at the tip of a fading arm
  wLoop: 1.3,
  // --- randomness (all scaled by the N dial; kept gentle so CONTENT stays calm) ---
  hubDrift: 14,           // the whole pattern can sit this far off-center
  armTilt: 0.16,           // each arm tilts a little differently (radians)
  armLengthVar: 0.2,      // each arm reaches a slightly different distance
  waveAmount: 9,          // loops drift sideways along their arm in a slow wave
  sizeVar: 0.22,          // loops differ in size by up to about this fraction
  pressureInk: 28,        // like pencil pressure: some loops are darker, some lighter
  gapThreshold: 0.6,      // a loop is occasionally missing (higher = fewer gaps)
  // --- oval spectrum (scaled by the V dial; each loop picks its own roundness at random) ---
  ovalMax: 0.6,           // the most stretched a loop can get (kept calmer here so CONTENT stays orderly)
  ovalBias: 1,            // 1 = even mix of rounds and ovals; higher = mostly round; below 1 = mostly ovals
  ovalAlign: 0.8,         // 0 = ovals lean any which way; 1 = every oval lines up along its arm
  // --- dots: tiny specks spread over the open space (the E dial scales them; E = 0 removes them) ---
  // A dot grows as it gets closer to a swirl, but it is never as big as the swirl shape beside it (dotMaxFrac).
  dots: 170,              // how many dots
  dotSize: [0.9, 5],      // smallest (far from the swirls) and largest (right beside one) dot radius
  dotCurve: 1.5,          // 1 = grows steadily toward the swirls; higher = stays small until it is very close
  dotVar: 0.3,            // dots differ a little in size (scaled by the N dial)
  dotReach: 75,           // how far from a swirl its pull on a dot's size reaches
  dotNearShare: 0.55,     // share of the dots scattered right around the swirls (the rest are spread over the whole page)
  dotMaxFrac: 0.5,        // a dot is never bigger than this fraction of the swirl shape nearest to it
  dotClear: 4,            // empty space kept between a dot and any loop or word
  dotSpacing: 3,          // empty space kept between dots
  dotPush: true,          // true = the mouse pushes the dots like the loops (they spring back); false = they stay put
  inkDot: [70, 150],      // dot ink: darker beside the swirls, lighter far away
  // --- words from the emotion investigation (L dial; they turn with the image and ignore the mouse) ---
  // Set in Outfit, a light round sans close to the Apertura of the poster ("This is enough..."; Apertura is not a web font).
  // They run alongside the curves of the swirl arms and never sit on or inside a swirl.
  words: 10,
  wordList: ['calm', 'settled', 'enough', 'grounded', 'quiet', 'harmony', 'steady', 'rest', 'peace', 'gentle',
             'warmth', 'balance', 'still', 'at ease', 'soft', 'slow', 'sustained', 'inward'],
  wordFont: 'Outfit', wordWeight: 400, wordFallback: '"Trebuchet MS", Verdana, sans-serif',
  wordAlign: 'arms',      // 'arms' = words follow the curve of a swirl arm
  wordOffset: [24, 62],   // how far from the arm's line a word runs (design pixels)
  wordSize: [10, 21],
  wordSizeBias: 1.2,
  wordTracking: 0.12,
  wordTilt: 0.1,
  wordClear: 12,          // empty space kept between a word and any loop
  wordArmClear: 8,        // ... and between a word and the arm's own line
  wordReplace: false,
  inkWord: 55, wWord: 1,
};

// ---- 4. FREE settings (scatter) ----
const FREE_SET = {
  centerY: 0.5,           // hub height on the panel (0 = top, 1 = bottom)
  hubOuterSize: 9,        // outer ring at the hub
  hubInnerSize: 2.5,      // dot at the hub
  loopCount: 60,          // how many loops are scattered (scaled by the D dial)
  minGap: 26,             // breathing room between loops (smaller = more crowded)
  sizeMin: 4,             // smallest loop
  sizeMax: 8,             // largest loop at the lowest jitter ...
  sizeMaxPerJitter: 8,    // ... plus this much more for every step up on the J dial
  edgeOverflow: 20,       // how far past the panel edge loops may start (so some run off)
  outerSizeVar: 0.4,      // loops far from the hub differ in size by up to this fraction (0 = all alike; near the hub they stay steady)
  openGain: 1.3,          // how quickly loops open up with distance from the hub
  maxTries: 4000,         // how long to keep searching for free spots
  inkHub: 25, wHubOuter: 1.5, wHubInner: 2.5,   // ink darkness and line thickness at the hub
  inkNear: 35,            // ink for loops near the hub
  inkFar: 150,            // ink for loops far from the hub (lighter)
  wLoop: 1.2,
  // --- randomness (all scaled by the N dial; 0 turns them off) ---
  hubDrift: 40,           // the hub can sit this far off-center
  clusterScale: 0.006,    // size of the busy and empty patches (smaller = bigger patches)
  emptyBelow: 0.33,       // loops are kept out of the quietest patches (higher = emptier gaps, tighter groups)
  sizeVar: 0.45,          // loop size changes from patch to patch by up to about this fraction
  pressureInk: 25,        // like pencil pressure: some loops are darker, some lighter
  pressureW: 0.3,         // ... and some lines are thicker, some thinner
  faceOutward: 0.7,       // open loops turn so their gap faces away from the hub (0 = random, 1 = all outward)
  // --- oval spectrum (scaled by the V dial; each loop picks its own roundness at random) ---
  ovalMax: 1.1,           // the most stretched a loop can get (FREE goes furthest: up to about 2.1 times longer than wide)
  ovalBias: 0.9,          // 1 = even mix of rounds and ovals; higher = mostly round; below 1 = mostly ovals
  ovalAlign: 0.5,         // 0 = ovals lean any which way; 1 = every oval stretches away from the hub (as if drifting off)
  // --- words from the emotion investigation (L dial; they ignore the mouse) ---
  // Each word is set in a different, light and airy font. The Iteration 1 poster used a thin sans (Apotek) and an italic serif
  // (Perpetua) for "Release" and "Let go...", so the fonts below are web fonts in the same spirit. Every word turns slowly about
  // its own middle while it rides around with the rest of the shapes, and it keeps clear of every loop as it turns.
  words: 8,
  wordList: ['free', 'unbound', 'weightless', 'boundless', 'release', 'let go', 'drift', 'open', 'expansive', 'infinite',
             'liberated', 'float', 'untethered', 'airborne', 'sky', 'dissolve'],
  wordFonts: [                                         // one is picked at random for each word
    { wordFont: 'Cormorant Garamond', wordWeight: 500, wordStyle: 'italic', wordFallback: 'Georgia, "Times New Roman", serif', wordScale: 1.35 },
    { wordFont: 'Josefin Sans', wordWeight: 300, wordFallback: '"Trebuchet MS", Verdana, sans-serif', wordTracking: 0.3 },
    { wordFont: 'Raleway', wordWeight: 300, wordFallback: '"Trebuchet MS", Verdana, sans-serif', wordTracking: 0.18 },
    { wordFont: 'Comfortaa', wordWeight: 300, wordFallback: '"Trebuchet MS", Verdana, sans-serif', wordScale: 0.95 },
    { wordFont: 'Caveat', wordWeight: 400, wordFallback: '"Comic Sans MS", cursive', wordScale: 1.4 },
  ],
  wordStraight: true,     // words sit on a straight line and turn about their middle
  wordSize: [12, 22],     // smallest and largest word (design pixels; each font also has its own wordScale)
  wordSizeBias: 1.0,
  wordTracking: 0.1,      // space between letters (a font can set its own)
  wordTilt: 0.08,         // how far each letter can turn off the line (scaled by the N dial)
  wordSpin: [5, 14],      // how fast a word turns, degrees per second (each picks its own speed and direction, at random)
  wordClear: 6,           // empty space kept between a word's turning circle and the loops around it
  wordReplace: true,      // true = a word takes the place of the few loops under its turning circle
  wordMaxLoops: 5,        // a word may replace at most this many loops (else it looks for another spot)
  inkWord: 60, wWord: 1,
  pressureInk: 25,
  // --- dots: a few small specks sprinkled over the open space (the E dial scales them; E = 0 removes them) ---
  dots: 38,               // how many dots (kept low on purpose: they are only a sprinkle)
  dotSize: [1.2, 3.4],    // smallest and largest dot radius
  dotMaxFrac: 0.45,       // a dot is never bigger than this fraction of the loop nearest to it
  dotClear: 12,           // empty space kept between a dot and any loop or word
  dotSpacing: 34,         // empty space kept between dots (bigger = sparser)
  dotPush: true,          // true = the mouse pushes the dots like the loops (they drift and settle); false = they stay put
  inkDot: [70, 150],      // dot ink: darker near the hub, lighter far out
};

// ---- 4b. Spheres (press P to switch them on / off) ----
// Every loop becomes a ball: a soft shaded disc under the hand-drawn line, lit from one fixed spot.
// The light stays put on screen while the image rotates, so the balls roll under it.
const SPHERE_SET = {
  on: true,
  roundness: 0.3,         // how far the ovals still stretch (1 = as before, 0 = every loop a perfect circle)
  size: 0.93,             // the ball's size compared with the loop line (1 = out to the line)
  light: -2.36,           // direction the light comes from (radians; -2.36 = upper left, -1.57 = straight above)
  lightShift: 0.38,       // how far the highlight sits toward the light (0 = dead center, 1 = at the rim)
  shadeMid: 0.10,         // how dark the middle of the ball is (0 = clear, 1 = full ink)
  shadeEdge: 0.55,        // how dark the shadowed rim is
  inkDark: 0.6,           // the shade is the loop's ink darkened by this much (1 = same ink, lower = darker)
  solid: true,            // true = paper-colored under the shading, so the ball looks solid
  spin: true,             // true = the light stays fixed on screen while the image rotates
  minR: 3,                // loops smaller than this (design px) stay flat
};

// ---- 4c. Color (press C to switch it on / off) ----
// Each pattern has its own hue. Near the hub the ink is a deep, dark tint of that hue (almost the old pencil gray);
// the farther a shape is from the hub, the more potent its hue becomes, blending smoothly with no steps.
const COLOR_SET = {
  on: true,
  hue: { happy: [255, 111, 31],      // HAPPY: orange
         content: [244, 184, 0],     // CONTENT: yellow
         free: [94, 200, 229] },     // FREE: light blue
  start: 0.04,            // distance from the hub (0 = hub, 1 = farthest shape) where the hue starts to build
  end: 0.8,               // distance where the hue is at full strength
  curve: 1.1,             // 1 = builds steadily; higher = stays muted for longer, then blooms near the edge
  minPotency: 0.22,       // how much hue even the hub has (0 = pure dark ink at the hub)
  deep: 0.32,             // how dark the hub-end ink is (fraction of the hue; 0 = black)
  bodyTint: 0.5,          // how much hue the sphere's body picks up at full strength (on top of SPHERE_SET.shadeMid)
  lightTint: 0.4,         // how much light tint of the hue the sphere's highlight carries (0 = clear paper, 1 = solid light tint)
  lightMix: 0.5,          // how pale that highlight is (0 = the full hue, 1 = white)
  bg: 0.15,               // background: a light wash of the pattern's own hue (0 = plain paper, 1 = the full hue)
  paper: [250, 249, 245], // the paper the wash is mixed into
};

// ---- 5. Look and canvas ----
const PAPER = '#F4F3EF';
const PANEL = 800;               // each pattern's canvas is PANEL x PANEL px (the minimum allowed is 800)
const START_VIEW = 0;            // which view opens first: 0 = HAPPY, 1 = CONTENT, 2 = FREE, 3 = all three
const GAP = 24;                  // space between panels in the "all three" view
const SHOW_LABELS = true;        // small on-screen caption (saved PNGs never include it)
const PIXEL_DENSITY = 2;         // 2 = sharper (saved PNG is 1600 x 1600); 1 = saved PNG is exactly 800 x 800
const FIT_TO_PREVIEW = true;     // true  = shrink the picture on screen so all of it fits in the preview pane
                                 // false = show at true size and scroll
                                 // (either way the canvas is still 800 x 800 and saved PNGs are full size)

// ---- 6. Rotation animation (press T to start / stop) ----
const SPIN_SPEED = { happy: 10, content: -6, free: 4 };   // degrees per second for each pattern:
                                 // positive = clockwise, negative = counter-clockwise, 0 = that pattern stays still
const SPIN_PIVOT = 'hub';        // 'hub' = each pattern turns around its own center, 'panel' = around the middle of the panel
const START_SPINNING = false;    // true = the sketch opens already rotating

// Speed controls. [ and ] step slower / faster through SPEED_STEPS, 0 puts the speed back to START_SPEED_STEP.
// They change only the pattern you are looking at (or all three in the "A" view).
const SPEED_STEPS = [0.25, 0.5, 1, 2, 4];   // multipliers on SPIN_SPEED (1 = exactly the speeds above, 4 = four times as fast)
const START_SPEED_STEP = 2;      // which step the sketch opens on (2 = the third one, so x1 above)
const ROW_SPREAD = [0.5, 1, 1.5];   // K cycles how different the rows' speeds are (0.5 = rows nearly alike, 1 = as set below,
                                 //   1.5 = a bigger gap between the fast inner rows and the slow outer rows)
const START_ROW_SPREAD = 1;      // which spread the sketch opens on (position in the list above; 1 = the middle one)
const FRAME_RATE = 30;           // frames per second while spinning (lower it if the animation stutters on your computer)

// Rows turning at different speeds: HAPPY (each ring is a row) and FREE (rows = bands of distance from the hub).
// CONTENT is not listed, so it keeps turning as one piece. Press B to switch the rows together / apart.
// "inner" and "outer" multiply that pattern's SPIN_SPEED for its innermost and outermost row; the rows in
// between step evenly from one to the other (2 = twice as fast, 0.5 = half as fast, 0 = that row stands still).
const ROWS_START_APART = true;   // true = rows turn at different speeds when the sketch opens
const ROW_SPIN = {
  happy: { inner: 2.5, outer: 0.4, alternate: false },             // inner rings race, outer ones drift
  free:  { inner: 2.5, outer: 0.4, alternate: false, bands: 5 },   // bands = how many rows of distance FREE is split into
  // alternate: true makes every other row turn the opposite way (like gears)
};

// ---- 7. Transitions when you switch patterns (keys 1 2 3, A, or the left / right arrow keys) ----
const TRANSITION_MS = 900;       // how long the fade takes, in milliseconds (0 = switch instantly, like before)
const TRANSITION_RIPPLE = 0.6;   // 0 = each pattern fades as a whole piece
                                 // higher = its loops appear one by one from the hub outward and vanish from the outside in
                                 // (0.6 = a gentle ripple, 0.95 = very staggered). The old pattern fades out while the new one fades in.

// ---- 8. Mouse interaction (press H to switch it on / off) ----
// Move the mouse over the loops and they are pushed away, then settle back. Each pattern reacts in its own way.
// push   = how hard the mouse shoves a loop           stiff = how strongly a loop is pulled back to its place
// damp   = how quickly its motion dies away           max   = the farthest a loop can be pushed from its place
// wander = how much a pushed loop drifts about on its own      calm = how fast that drifting fades (higher = sooner)
// pad    = extra reach around each loop so small ones are easy to hit (design pixels)
// Rule of thumb: damp near 2 x sqrt(stiff) = snaps back with no overshoot; far below that = floaty, swings back and forth.
const HOVER_START_ON = true;     // true = the mouse pushes loops when the sketch opens
const HOVER_SPEED_BOOST = 1;     // a fast mouse pushes harder (0 = speed makes no difference, 2 = much harder)
const HOVER = {
  // HAPPY: the inner rows and the middle snap straight back; the outer rows (and the breakaway loops) are loose and free
  happy: { push: 2800, stiff: 50, damp: 14.5, max: 34, wander: 0, calm: 4, pad: 12,
           outer: { push: 1700, stiff: 2.2, damp: 0.8, max: 120, wander: 140, calm: 0.35 },
           outerFromRow: 3, outerFullRow: 5 },   // rows: 0 = hub, 1-5 = the rings, 6 = breakaway. Loose from row 3, fully loose by row 5
  // CONTENT: every loop snaps back into place smoothly (damp is a little above the no-overshoot value)
  content: { push: 2800, stiff: 55, damp: 15, max: 34, wander: 0, calm: 4, pad: 12 },
  // FREE: pushed loops float off and keep moving around for a while before slowly drifting home
  free: { push: 1700, stiff: 1.2, damp: 0.8, max: 170, wander: 120, calm: 0.5, pad: 16 },
};

// =====================================================================
//  CODE (you don't need to edit below this line)
// =====================================================================

// the patterns are designed on a DESIGN x DESIGN square, then scaled up to fill the PANEL
const DESIGN = 520;
const PW = DESIGN, PH = DESIGN;
const FIT = Math.max(PANEL, 800) / DESIGN;
const PANEL_PX = Math.max(PANEL, 800);   // enforces the 800 minimum

const STATES = [
  { name: 'HAPPY (burst)',     file: 'happy',   build: makeHappy },
  { name: 'CONTENT (cross)',   file: 'content', build: makeContent },
  { name: 'FREE (scatter)',    file: 'free',    build: makeFree },
];

let cnv, view = START_VIEW, capturing = false;
let spinning = START_SPINNING, spinDir = 1, rowsApart = ROWS_START_APART, rsi = START_ROW_SPREAD;
const speedStep = [START_SPEED_STEP, START_SPEED_STEP, START_SPEED_STEP];   // each pattern's place in SPEED_STEPS
const angles = [0, 0, 0];             // how far each pattern has turned (radians)
const vis = [1, 1, 1];                // how visible each pattern is right now (0 = faded out, 1 = fully there)
let wordClock = 0;                     // seconds the spinning words have been turning (they stop, reverse and reset with the patterns)
let spinNow = 0;                       // how far the row being drawn has turned (the spheres' light stays put against it)
let marks = [null, null, null];        // each pattern's loops, built once and reused every frame

function canvasW() { return view === 3 ? 3 * PANEL_PX + 2 * GAP : PANEL_PX; }
function applyFit() {
  if (!FIT_TO_PREVIEW) return;
  const el = cnv.elt;
  el.style.display = 'block';
  el.style.maxWidth = '100%';
  el.style.height = 'auto';
}

function setup() {
  cnv = createCanvas(canvasW(), PANEL_PX);
  cnv.parent('gen-canvas-wrap');
  pixelDensity(PIXEL_DENSITY);
  applyFit();
  frameRate(FRAME_RATE);
  vis.forEach((_, i) => { vis[i] = visTarget(i); });   // open with the chosen pattern(s) already showing
  setupMouse();
  updateLoop();
}

// ---------- transitions ----------
function visTarget(i) { return view === 3 || view === i ? 1 : 0; }         // the pattern(s) on screen should be fully visible
function isFading() { return vis.some((v, i) => v !== visTarget(i)); }
function updateLoop() { if (spinning || isFading() || hoverBusy()) loop(); else noLoop(); }   // keep drawing only while something moves

// move every pattern a step toward its target (fully in for the one you chose, fully out for the others)
let fadeClock = 0;                                    // when the fades were last moved (ms), so timing stays true after idle
function stepFades() {
  const now = millis(), ms = Math.min(now - fadeClock, 50);
  fadeClock = now;
  const fadeStep = TRANSITION_MS > 0 ? ms / TRANSITION_MS : 1;
  vis.forEach((v, i) => {
    const t = visTarget(i);
    vis[i] = t > v ? Math.min(t, v + fadeStep) : Math.max(t, v - fadeStep);
  });
}

// each loop's own fade (0 to 1) while its pattern is fading; null when the pattern is fully visible
function fadeFor(i) {
  const v = vis[i];
  if (v >= 1) return null;
  const e = v * v * (3 - 2 * v);                                  // ease in and out
  const S = constrain(TRANSITION_RIPPLE, 0, 0.95);
  return m => constrain((e - m.s * S) / (1 - S), 0, 1);           // m.s = how far the loop is from the hub (0 to 1)
}

// ---------- mouse interaction ----------
// Every loop is a little spring: it has an offset (ox, oy) from its place and a speed (vx, vy).
// The mouse pushes loops it is over; the spring pulls them home. Stiff + well damped = snaps back,
// loose + barely damped = floats around. The numbers for each pattern live in HOVER at the top.
let hoverOn = HOVER_START_ON, hoverWake = 0, hoverClock = 0, hoverMotion = 0;
const mouse = { x: 0, y: 0, inside: false, speed: 0, t: 0 };       // position on the canvas, how fast it moves, when it last moved

function setupMouse() {
  const el = cnv.elt;
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();                          // works even when the canvas is scaled to fit the pane
    const x = (e.clientX - r.left) * (width / r.width), y = (e.clientY - r.top) * (height / r.height);
    const now = performance.now();
    if (mouse.inside && now > mouse.t) mouse.speed = lerp(mouse.speed, Math.hypot(x - mouse.x, y - mouse.y) / ((now - mouse.t) / 1000), 0.4);
    mouse.x = x; mouse.y = y; mouse.t = now; mouse.inside = true;
    wakeHover();
  });
  el.addEventListener('pointerleave', () => { mouse.inside = false; mouse.speed = 0; wakeHover(); });
}
function wakeHover() {                                             // start drawing again so the loops can react
  const now = performance.now();
  if (now - hoverClock > 100) hoverClock = now;
  hoverWake = now;
  updateLoop();
}
function hoverBusy() { return performance.now() - hoverWake < 600 || hoverMotion > 0.6; }   // true while loops are moving

function smooth01(x) { x = constrain(x, 0, 1); return x * x * (3 - 2 * x); }

// the numbers a loop follows: HAPPY blends from its "inner" values to its "outer" values by row
function hoverParams(H, m) {
  if (!H.outer) return H;
  const t = smooth01((m.band - H.outerFromRow) / (H.outerFullRow - H.outerFromRow)), O = H.outer;
  const L = (a, b) => a + (b - a) * t;
  return { push: L(H.push, O.push), stiff: L(H.stiff, O.stiff), damp: L(H.damp, O.damp), max: L(H.max, O.max),
           wander: L(H.wander, O.wander), calm: L(H.calm, O.calm), pad: H.pad };
}

function pivotFor(ms) { return SPIN_PIVOT === 'panel' ? { x: PW / 2, y: PH / 2 } : { x: ms[0].x, y: ms[0].y }; }

function stepHover() {
  const now = performance.now(), dt = Math.min(now - hoverClock, 33) / 1000;
  hoverClock = now;
  hoverMotion = 0;
  if (dt <= 0) return;
  const sp = mouse.inside && now - mouse.t < 120 ? mouse.speed : 0;           // a mouse that has stopped counts as not moving
  const boost = 1 + HOVER_SPEED_BOOST * Math.min(sp / 700, 2);
  const SUB = 2, h = dt / SUB, t = now / 1000;
  for (let i = 0; i < 3; i++) {
    const ms = marks[i];
    if (!ms) continue;
    const H = HOVER[STATES[i].file], rows = rowFactors(i), pv = pivotFor(ms);
    const x0 = view === 3 ? i * (PANEL_PX + GAP) : 0;
    const Mx = (mouse.x - x0) / FIT, My = mouse.y / FIT;                       // the mouse, on this pattern's design square
    const active = hoverOn && mouse.inside && visTarget(i) === 1 && Mx >= 0 && Mx <= PW && My >= 0 && My <= PH;
    for (const m of ms) {
      if (m.kind === 'spark' || m.kind === 'word' || m.fixed) continue;   // spark strokes and words ignore the mouse and stay put
      const P = hoverParams(H, m);
      const th = angles[i] * (rows ? rows[m.band] : 1), c = Math.cos(th), s = Math.sin(th);   // how far this loop's row has turned
      let ax = 0, ay = 0, touched = false;
      for (let k = 0; k < SUB; k++) {
        ax = -P.stiff * m.ox - P.damp * m.vx; ay = -P.stiff * m.oy - P.damp * m.vy;       // the spring pulls home, damping slows it
        if (active) {
          const bx = m.x + m.ox - pv.x, by = m.y + m.oy - pv.y;
          const px = pv.x + bx * c - by * s, py = pv.y + bx * s + by * c;      // where the loop is drawn right now
          let dx = px - Mx, dy = py - My;
          const d = Math.hypot(dx, dy), R = m.r * (1 + 0.5 * m.ov) + P.pad;
          if (d < R) {                                                         // the mouse is over it: shove it away
            const f = Math.pow(1 - d / R, 1.5);
            if (d < 1e-3) { dx = Math.cos(m.a0); dy = Math.sin(m.a0); } else { dx /= d; dy /= d; }
            touched = true;
            const a = P.push * f * boost;
            ax += (dx * c + dy * s) * a;                                       // turn the push back into the pattern's own frame
            ay += (-dx * s + dy * c) * a;
            m.ex = Math.max(m.ex, Math.min(1, f * 2));                         // this loop has been "excited" by the mouse
          }
        }
        if (P.wander && m.ex > 0.01) {                                         // excited loops drift about on their own
          const ang = noise(m.x * 0.012, m.y * 0.012, t * 0.5) * TWO_PI * 2;
          ax += Math.cos(ang) * P.wander * m.ex; ay += Math.sin(ang) * P.wander * m.ex;
        }
        m.vx += ax * h; m.vy += ay * h;
        m.ox += m.vx * h; m.oy += m.vy * h;
        m.ex *= Math.exp(-P.calm * h);
        const L = Math.hypot(m.ox, m.oy);
        if (L > P.max) {                                                       // never pushed farther than "max"
          m.ox *= P.max / L; m.oy *= P.max / L;
          const vn = (m.vx * m.ox + m.vy * m.oy) / P.max;                      // speed still heading outward is removed
          if (vn > 0) { m.vx -= vn * m.ox / P.max; m.vy -= vn * m.oy / P.max; }
        }
      }
      const speed = Math.hypot(m.vx, m.vy), away = Math.hypot(m.ox, m.oy);
      if (m.ex < 0.01 && speed < 0.4 && away < 0.15 && !touched) { m.ox = m.oy = m.vx = m.vy = 0; }   // back home: stop
      else hoverMotion = Math.max(hoverMotion, speed + 0.05 * Math.hypot(ax, ay), !touched && away > 0.15 ? 1 : 0);   // keep going until it is home
    }
  }
}

// work out each mark's colors from how far it sits from the hub (m.s, 0 to 1): the farther out, the more potent the hue
// the background of a pattern: the plain paper with a light wash of the pattern's hue
function bgOf(file) {
  const C = COLOR_SET, hue = C.hue[file];
  return C.paper.map((v, i) => Math.round(v + (hue[i] - v) * C.bg));
}
function colorize(ms, file) {
  const C = COLOR_SET, hue = C.hue[file], paper = bgOf(file);                // lighter ink fades toward the pattern's own background
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const deep = hue.map(v => v * C.deep);
  for (const m of ms) {
    let p = constrain((m.s - C.start) / (C.end - C.start), 0, 1);
    p = C.minPotency + (1 - C.minPotency) * Math.pow(p, C.curve);
    const L = constrain(m.gray / 255, 0, 1);                                  // a lighter pencil pressure stays a little lighter
    const c0 = mix(deep, paper, L * 0.5), c1 = mix(hue, paper, L * 0.12);
    const body = mix(c0, hue, p);
    m.cl = { p, bg: paper, line: mix(c0, c1, p).map(Math.round), body: body.map(Math.round), light: mix(body, [255, 255, 255], C.lightMix).map(Math.round),
             edge: mix(deep, hue.map(v => v * 0.62), p).map(Math.round), word: mix(deep, hue.map(v => v * 0.68), p).map(Math.round) };
  }
}
// set the line color of a mark (its colour, or its pencil gray with color off)
function inkStroke(m, a) {
  if (COLOR_SET.on && m.cl) { const c = m.cl.line; stroke(c[0], c[1], c[2], 255 * a); }
  else if (a < 1) { stroke(m.gray, 255 * a); } else { stroke(m.gray); }
}

// build a pattern's loops (only when something changes, not every frame)
function getMarks(i) {
  if (!marks[i]) {
    randomSeed(seed * 100 + i);          // same seed = same marks, so changes are comparable
    noiseSeed(seed * 100 + i);           // the smooth randomness is repeatable too
    const built = STATES[i].build({ density: DENSITY[di], jitter: JITTER[ji], open: OPENNESS[oi], rand: RANDOMNESS[ri],
                                   oval: OVALNESS[vi] * (SPHERE_SET.on ? SPHERE_SET.roundness : 1), extras: SPARKLE[ei], words: WORDS[wl] });
    const hub = built[0];
    built.forEach(m => { if (!m.kind && Math.hypot(m.x - hub.x, m.y - hub.y) < 0.5) { m.flat = true; } });   // the hub's rings and the sun's corona stay flat                                  // for the fade: how far each loop is from the hub, 0 to 1
    const far = Math.max(1, ...built.map(m => dist(m.x, m.y, hub.x, hub.y)));
    built.forEach(m => { m.s = dist(m.x, m.y, hub.x, hub.y) / far; });
    colorize(built, STATES[i].file);
    marks[i] = built;
  }
  return marks[i];
}

function draw() {
  background(PAPER);
  if (spinning && !capturing) {          // turn each pattern a little (degrees per second -> radians this frame)
    const dt = Math.min(deltaTime, 50) / 1000;
    STATES.forEach((s, i) => { angles[i] += radians(SPIN_SPEED[s.file]) * SPEED_STEPS[speedStep[i]] * spinDir * dt; });
    wordClock += dt * SPEED_STEPS[speedStep[2]] * spinDir;     // FREE's words turn at FREE's speed
  }
  if (!capturing) { stepFades(); stepHover(); }                // saved images skip the fade and show the chosen pattern only
  const shown = view === 3 ? [0, 1, 2] : [view];
  const drawn = capturing ? shown : [0, 1, 2].filter(i => vis[i] > 0 || shown.includes(i));   // plus any pattern still fading out
  drawn.forEach(i => {
    const x0 = view === 3 ? i * (PANEL_PX + GAP) : 0;
    push();
    translate(x0, 0);
    scale(FIT);                           // draw on the design square, scaled up to the panel
    const bg = COLOR_SET.on ? bgOf(STATES[i].file) : [244, 243, 239];        // each pattern's own light background
    noStroke(); fill(bg[0], bg[1], bg[2], capturing ? 255 : 255 * vis[i]);   // (it fades in and out with the pattern)
    rect(0, 0, PW, PH);
    drawPanel(getMarks(i), view === 3 && !capturing, angles[i], rowFactors(i), capturing ? null : fadeFor(i));
    pop();
    if (SHOW_LABELS && !capturing && shown.includes(i)) drawLabel(x0, STATES[i].name, i);
  });
  if (!spinning && !isFading() && !hoverBusy()) noLoop();     // nothing is moving any more: stop redrawing
}

// how fast each row turns, as a multiple of the pattern's spin speed (null = the whole pattern turns as one piece)
function rowFactors(i) {
  const S = ROW_SPIN[STATES[i].file];
  if (!S || !rowsApart) return null;
  const n = i === 0 ? HAPPY_SET.rings + 2 : S.bands;      // HAPPY: hub + each ring + the breakaway loops
  return Array.from({ length: n }, (_, b) => {
    const base = lerp(S.inner, S.outer, n > 1 ? b / (n - 1) : 0);                      // the speed set in ROW_SPIN
    const f = Math.sign(base) * Math.pow(Math.abs(base), ROW_SPREAD[rsi]);              // K widens or narrows the gap
    return f * (S.alternate && b % 2 ? -1 : 1);
  });
}

function drawLabel(x0, name, i) {
  noStroke(); fill(60, 210); textFont('monospace'); textAlign(LEFT, BOTTOM);
  textSize(15); text(name, x0 + 20, PANEL_PX - 80);
  textSize(12);
  const rows = ROW_SPIN[STATES[i].file] ? ` | rows ${rowsApart ? 'apart x' + ROW_SPREAD[rsi] : 'together'}` : '';
  text(`spin ${spinning ? 'on' : 'off'} | speed x${SPEED_STEPS[speedStep[i]]}${rows} | mouse ${hoverOn ? 'on' : 'off'}`, x0 + 190, PANEL_PX - 82);
  text(`seed ${seed} | density x${DENSITY[di]} | jitter x${JITTER[ji]} | openness x${OPENNESS[oi]} | swirl ${SWIRL[wi]} | random x${RANDOMNESS[ri]} | ovals x${OVALNESS[vi]} | sparks x${SPARKLE[ei]} | words x${WORDS[wl]} | spheres ${SPHERE_SET.on ? 'on' : 'off'} | color ${COLOR_SET.on ? 'on' : 'off'}`,
       x0 + 20, PANEL_PX - 60);
  text('keys: SPACE = regenerate | 1 2 3 / arrows = pattern | A = all | S = save | H = mouse push', x0 + 20, PANEL_PX - 40);
  text('change: R D J O W N V E L P C U | spin: T go/stop, Y reverse, X reset, B rows, K spread | speed: [ ] 0', x0 + 20, PANEL_PX - 20);
}

// ---------- the three rules ----------
// The randomness comes in two kinds:
//   random()  : jumpy, different every time (placement, size, wobble)
//   nz()      : smooth and repeatable (the N dial turns it up), so neighbours vary together,
//               like pencil pressure or a hand that drifts, instead of static.

// smooth randomness: returns a value between about -1 and 1 for any inputs (same seed = same values)
function nz(a, b = 0, c = 0) { return constrain((noise(a, b, c) - 0.5) * 2.4, -1, 1); }

// a repeatable random number between 0 and 1 for any inputs (it doesn't disturb the random() sequence,
// so the layout stays the same and only the sizes change)
function hash01(a, b = 0) { const v = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); }

// HAPPY: hub of small rings, loops placed on rings around it, each ring bigger and fuller,
// then larger loops break away beyond the last ring
function makeHappy(c) {
  const H = HAPPY_SET, R = c.rand, out = [];
  const cx = PW / 2 + R * H.hubDrift * nz(1.5, 2.5);
  const cy = PH * H.centerY + R * H.hubDrift * nz(4.5, 6.5);
  for (let k = 0; k < H.hubLoops; k++) { out.push(mk(cx, cy, H.hubSizeStart + k * H.hubSizeStep, 0, H.inkHub, H.wHub)); }
  for (let k = 1; k <= H.rings; k++) {
    const ringR = H.ringStart + k * H.ringStep;
    const n = round((H.loopsBase + k * H.loopsGrowth) * c.density);
    const size = H.sizeStart + k * H.sizeGrowth;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TWO_PI + k * H.ringTwist + randomGaussian() * H.angleJitter * c.jitter;
      const bulge = 1 + R * H.lopsided * nz(cos(a) * 1.2 + k * 0.3, sin(a) * 1.2 + 7);   // blobby rings
      const rad = (ringR + randomGaussian() * H.radiusJitter * c.jitter) * bulge;
      const m = mk(cx + cos(a) * rad, cy + sin(a) * rad,
                   size * random(0.8, 1.2) * (1 + R * H.sizeVar * nz(i * 0.8 + k * 5, k * 3)),
                   c.open * H.openRing,
                   H.inkRing + R * H.pressureInk * nz(i * 0.7 + k * 9, 11),
                   H.wRing * (1 + R * H.pressureW * nz(i * 0.5 + k * 4, 21)));
      ovalize(m, H, c, cx, cy);
      m.band = k;                                                            // its ring (row 0 is the hub)
      const missing = R > 0 && noise(i * 0.8 + k * 17, k * 2.3 + 50) > H.gapThreshold;
      if (!missing) out.push(m);
    }
  }
  const outer = round(H.breakaway * c.density);                               // breakaway loops
  const lobe = noise(60, 70) * TWO_PI;                                        // where the two bursts point
  for (let i = 0; i < outer; i++) {
    let a = random(TWO_PI);
    a += R * H.lobeStrength * sin(2 * (a - lobe));                            // pull toward the two bursts
    const rad = random(H.ringStart + (H.rings + 1) * H.ringStep, H.breakawayReach);
    const m = mk(cx + cos(a) * rad, cy + sin(a) * rad,
                 random(H.breakawaySize[0], H.breakawaySize[1]) * (1 + R * H.sizeVar * nz(i * 1.3, 80))
                   * (1 + H.outerSizeVar * (2 * hash01(i, 5.5) - 1)),            // outer loops vary in size
                 c.open * H.openBreakaway,
                 H.inkBreakaway + R * H.pressureInk * nz(i * 0.9, 12),
                 H.wBreakaway * (1 + R * H.pressureW * nz(i * 0.6, 22)));
    ovalize(m, H, c, cx, cy);
    m.band = H.rings + 1;                                                    // the breakaway loops are the last row
    out.push(m);
  }
  if (H.sunHub) addSun(out, c, cx, cy);                                       // the hub becomes a sketched sun (added after, so no loop moves)
  if (c.extras > 0) addHappyExtras(out, c, cx, cy);                           // sparks and specks go in last, so nothing else moves
  if (c.words > 0) addWords(out, c, cx, cy, HAPPY_SET, null);                 // the words come after everything (they replace what they land on)
  return out;
}

// ---------- HAPPY's explosion extras: spark strokes and tiny specks ----------
function mkExtra(kind, x, y, r, gray, w, band) {
  return { kind, x, y, r, gray, w, band, ov: 0, tilt: 0, open: 0, ox: 0, oy: 0, vx: 0, vy: 0, ex: 0, a0: random(TWO_PI) };
}

// the hub as a sketch of a sun / burning star: a glowing core of rings, a rough double-struck corona,
// then rays all the way round, alternating long flickering flames and short dashes
function addSun(out, c, cx, cy) {
  const H = HAPPY_SET, R = c.rand, S = H.sunRadius;
  out.splice(H.sunCore, Math.max(0, H.hubLoops - H.sunCore));       // keep just the core rings of the old hub
  for (const m of out) {                                            // make room: a ring loop that sits inside the sun is moved out
    if (m.band === 0) continue;
    const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy) || 1, need = S + 3 + m.r * (1 + 0.5 * m.ov);
    if (d < need) { m.x = cx + dx / d * need; m.y = cy + dy / d * need; }
  }
  for (const [f, open] of [[0.47, 0.3], [0.53, 0.45]]) {            // two loose corona strokes that don't quite close
    const m = mk(cx, cy, S * f, open, H.inkSun, H.wSun); m.band = 0; out.push(m);
  }
  const n = H.sunRays, rayStep = TWO_PI / n, turn = random(TWO_PI);
  for (let i = 0; i < n; i++) {
    const long = i % 2 === 0;
    const a = turn + i * rayStep + random(-0.5, 0.5) * rayStep * 0.4;       // not perfectly even, like a hand-drawn sun
    const r0 = S * H.sunRayStart * random(0.95, 1.08);
    const r1 = S * (long ? random(0.9, 1) : random(0.72, 0.8)) * (1 + R * 0.08 * nz(i * 0.8, 91));
    const ray = mkExtra('ray', cx + cos(a) * (r0 + r1) / 2, cy + sin(a) * (r0 + r1) / 2, (r1 - r0) / 2,
                        H.inkSun + R * H.pressureInk * 0.5 * nz(i * 0.7, 92), H.wSun * (long ? 1.05 : 0.9), 0);
    ray.len = r1 - r0; ray.dir = a + random(-0.05, 0.05); ray.bend = random(-1, 1) * 0.08;
    ray.wave = long ? H.sunFlame * random(0.6, 1.2) * (random() < 0.5 ? -1 : 1) : 0;   // long rays flicker like flame
    out.push(ray);
  }
}

// how far a point is from the body of a mark (zero or less = touching it)
function gapTo(m, x, y) {
  if (m.kind === 'word') {                                                  // a word is a chain of small circles, one per letter
    let g = 1e9;
    for (const f of m.fp) { g = Math.min(g, Math.hypot(x - f[0], y - f[1]) - f[2]); }
    return g;
  }
  if (m.kind === 'spark' || m.kind === 'ray') {
    const hx = Math.cos(m.dir) * m.len / 2, hy = Math.sin(m.dir) * m.len / 2;
    const ax = m.x - hx, ay = m.y - hy, bx = hx * 2, by = hy * 2;
    const t = constrain(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by), 0, 1);
    return Math.hypot(x - (ax + bx * t), y - (ay + by * t));
  }
  return Math.hypot(x - m.x, y - m.y) - m.r * (m.kind === 'dot' ? 1 : 1 + 0.5 * m.ov);
}

// can a thing of this size sit at (x, y) without touching anything placed so far?
// Marks in a different row turn at a different speed, so they must also stay out of each other's ring of travel.
function roomAt(out, x, y, rad, band, cx, cy) {
  const d0 = Math.hypot(x - cx, y - cy);
  return out.every(m => {
    if (gapTo(m, x, y) <= rad + 3) return false;
    if (m.band !== band) {
      const dm = Math.hypot(m.x - cx, m.y - cy);
      const reach = m.kind === 'spark' || m.kind === 'ray' ? m.len / 2 : m.r * (m.kind === 'dot' ? 1 : 1 + 0.5 * m.ov);
      if (Math.abs(d0 - dm) <= reach + rad + 3) return false;
    }
    return true;
  });
}

function addHappyExtras(out, c, cx, cy) {
  const H = HAPPY_SET, R = c.rand;
  const nSpark = round(H.sparks * c.density * c.extras), nSpeck = round(H.specks * c.density * c.extras);
  const bandOf = d => constrain(round((d - H.ringStart) / H.ringStep), 0, H.rings + 1);   // which ring's row a spot belongs to
  const onPanel = (x, y, pad) => x > -pad && x < PW + pad && y > -pad && y < PH + pad;

  // spark strokes: short lines pointing straight out from the hub, longer the farther out they are
  for (let n = 0, tries = 0; n < nSpark && tries < nSpark * 80; tries++) {
    const a = random(TWO_PI);
    const d = lerp(H.sparkRange[0], H.sparkRange[1], Math.pow(random(), 1 / (1 + H.sparkFarBias)));
    const x = cx + cos(a) * d, y = cy + sin(a) * d;
    if (!onPanel(x, y, 0)) continue;
    const t = (d - H.sparkRange[0]) / (H.sparkRange[1] - H.sparkRange[0]);
    const len = lerp(H.sparkLen[0], H.sparkLen[1], Math.pow(t, 0.9)) * random(0.75, 1.25);
    const dir = a + random(-H.sparkLean, H.sparkLean), bend = random(-1, 1) * H.sparkBend;
    const band = bandOf(d);
    let ok = true;
    for (let s = -2; s <= 2 && ok; s++) { ok = roomAt(out, x + cos(dir) * len / 4 * s, y + sin(dir) * len / 4 * s, 0.6, band, cx, cy); }
    if (!ok) continue;
    const sp = mkExtra('spark', x, y, len / 2, H.inkSpark + R * H.pressureInk * nz(n * 0.9, 33),
                       H.wSpark * (1 + R * H.pressureW * nz(n * 0.6, 44)), band);
    sp.len = len; sp.dir = dir; sp.bend = bend;
    out.push(sp); n++;
  }

  // tiny specks: a spray of dots and tiny open loops, mostly out in the open space
  for (let n = 0, tries = 0; n < nSpeck && tries < nSpeck * 40; tries++) {
    const a = random(TWO_PI), d = lerp(H.speckRange[0], H.speckRange[1], Math.pow(random(), 0.8));
    const x = cx + cos(a) * d, y = cy + sin(a) * d;
    if (!onPanel(x, y, 4)) continue;
    const t = constrain((d - H.speckRange[0]) / (H.speckRange[1] - H.speckRange[0]), 0, 1);
    const r = random(H.speckSize[0], H.speckSize[1]), band = bandOf(d);
    const gray = lerp(H.inkSpeck[0], H.inkSpeck[1], t) + R * H.pressureInk * 0.5 * nz(n * 1.1, 55);
    const asDot = random() < H.speckDots;
    if (!roomAt(out, x, y, r, band, cx, cy)) continue;
    if (asDot) out.push(mkExtra('dot', x, y, r, gray, 1, band));
    else { const m = mk(x, y, r * 1.5, random(0, 0.5), gray, 1); m.band = band; out.push(m); }
    n++;
  }
}

// ---------- the words (HAPPY's happiness words and CONTENT's content words) ----------
// The words come from the emotion investigation. Each pattern has its own font, matched to the Iteration 1 poster:
// HAPPY uses MuseoModerno Black (the heavy rounded type of "CANT HOLD IT IN!"); CONTENT uses Outfit, a light round
// sans close to the Apertura of "This is enough..." (Apertura is not a web font). Both are Google Fonts, loaded from the web;
// until a font arrives (or if it can't) its words are built with a fallback font, and the layout is rebuilt once the real font is ready.
const fontState = {};                                       // each group of fonts: 'wait' -> 'ready' (all loaded, or settled on the fallbacks)
let measureCache = {};                                     // letter widths, measured once per word at a big size and then scaled (keeps building fast)
function wordFontCSS(fs, S) { return `${S.wordStyle || 'normal'} ${S.wordWeight} ${fs}px "${S.wordFont}", ${S.wordFallback}`; }
function loadWordFonts(group, specs) {                     // load every font of a group; rebuild the layout once, when the last one has settled
  fontState[group] = 'wait';
  let pending = specs.length;
  specs.forEach(S => {
    let done = false;
    const settle = () => {
      if (done) { return; }
      done = true;
      if (--pending > 0) { return; }
      fontState[group] = 'ready';
      measureCache = {};                                     // the real fonts are in: measure again
      invalidate();
      try { if (typeof redraw === 'function') { redraw(); } } catch (e) { /* the sketch has not started yet: it will draw on its own */ }
    };
    try {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      const axis = S.wordStyle === 'italic' ? `ital,wght@1,${S.wordWeight}` : `wght@${S.wordWeight}`;
      link.href = `https://fonts.googleapis.com/css2?family=${S.wordFont.replace(/ /g, '+')}:${axis}&display=swap`;
      link.onload = () => document.fonts.load(wordFontCSS(20, S)).then(settle, settle);
      link.onerror = settle;
      document.head.appendChild(link);
      setTimeout(settle, 3000);                              // never wait more than a few seconds (the fallback font is used)
    } catch (e) { settle(); }
  });
}
loadWordFonts('happy', [HAPPY_SET]);
loadWordFonts('content', [CONTENT_SET]);
loadWordFonts('free', FREE_SET.wordFonts);

function wordMetrics(text, S) {
  const key = S.wordFont + '|' + S.wordWeight + '|' + (S.wordStyle || '') + '|' + text;
  let M = measureCache[key];
  if (!M) {                                                         // measure this word once, at 100 px, and scale it for every size
    const ctx = drawingContext;
    ctx.save(); ctx.font = wordFontCSS(100, S);
    M = { capH: ctx.measureText('H').actualBoundingBoxAscent || 70, total: ctx.measureText(text).width, adv: [], pre: [] };
    for (let i = 0; i < text.length; i++) { M.adv.push(ctx.measureText(text[i]).width); M.pre.push(ctx.measureText(text.slice(0, i)).width); }
    ctx.restore();
    measureCache[key] = M;
  }
  return M;
}

// set one word along a ring around the hub: each letter gets its own spot and turn.
function layoutWord(text, fs, d, a, dir, cx, cy, R, S) {
  const M = wordMetrics(text, S);
  const kk = fs / 100, track = S.wordTracking * fs, capH = M.capH * kk;
  const total = M.total * kk + track * (text.length - 1);
  const letters = [], fp = [];
  for (let i = 0; i < text.length; i++) {
    const adv = M.adv[i] * kk, pre = M.pre[i] * kk + track * i;
    const off = -total / 2 + pre + adv / 2;                          // distance along the ring from the word's middle
    const phi = a + dir * off / d;                                   // where that letter sits around the hub
    const dr = (random() - 0.5) * 2 * 0.5 * (0.4 + 0.6 * R);         // a hand-set wobble: in or out a little ...
    const rot = (random() - 0.5) * 2 * S.wordTilt * R;               // ... and turned a little
    const x = cx + Math.cos(phi) * d, y = cy + Math.sin(phi) * d;
    letters.push({ ch: text[i], ang: phi + (dir > 0 ? HALF_PI : -HALF_PI) + rot, wx: Math.cos(phi) * dr, wy: Math.sin(phi) * dr, x, y });
    fp.push([x, y, 0.5 * Math.max(capH * (S.wordHeightPad || 1), adv) + 1.5]);   // the circle this letter covers
  }
  return { letters, fp, capH, total };
}

// set one word on a straight line, centered on (cx, cy): FREE's words turn about their own middle
function layoutStraight(text, fs, cx, cy, R, S) {
  const M = wordMetrics(text, S);
  const kk = fs / 100, track = S.wordTracking * fs, capH = M.capH * kk;
  const total = M.total * kk + track * (text.length - 1);
  const letters = [];
  for (let i = 0; i < text.length; i++) {
    const adv = M.adv[i] * kk, pre = M.pre[i] * kk + track * i;
    const dr = (random() - 0.5) * 2 * 0.5 * (0.4 + 0.6 * R);         // the same hand-set wobble and turn as the other words
    const rot = (random() - 0.5) * 2 * S.wordTilt * R;
    letters.push({ ch: text[i], ang: rot, wx: 0, wy: dr, x: cx - total / 2 + pre + adv / 2, y: cy });
  }
  const r = Math.hypot(total / 2, capH) + 2;                           // the circle the word sweeps as it turns
  return { letters, fp: [[cx, cy, r]], capH, total };
}

// a smooth curve through the loops of one swirl arm, so words can follow it (with the distance travelled along it)
function smoothCurve(P) {
  let pts = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {                                    // Catmull-Rom: a gentle curve through every point
      const t = k / 8, t2 = t * t, t3 = t2 * t, q = j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      pts.push([q(0), q(1)]);
    }
  }
  pts.push(P[P.length - 1]);
  for (let pass = 0; pass < 3; pass++) {                             // iron out the small wobbles of the loops
    pts = pts.map((p, i) => (i === 0 || i === pts.length - 1) ? p : [(pts[i - 1][0] + 2 * p[0] + pts[i + 1][0]) / 4, (pts[i - 1][1] + 2 * p[1] + pts[i + 1][1]) / 4]);
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) { cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
  return { pts, cum, len: cum[cum.length - 1] };
}
function curveAt(C, s) {                                             // the point a distance s along the curve
  s = constrain(s, 0, C.len);
  let lo = 0, hi = C.cum.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (C.cum[mid] <= s) { lo = mid; } else { hi = mid; } }
  const seg = C.cum[hi] - C.cum[lo] || 1, u = (s - C.cum[lo]) / seg, a = C.pts[lo], b = C.pts[hi];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
function curveDir(C, s, span) {                                      // which way the curve is heading there (unit vector)
  const a = curveAt(C, s - span), b = curveAt(C, s + span), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
}

// the line `o` sideways of an arm's curve (positive = to its left), with a note of where it pinches or folds (a bend too tight for that distance)
function offsetCurve(C, o) {
  const n = C.pts.length, pts = [], cum = [0], bad = [];
  for (let i = 0; i < n; i++) {
    const a = C.pts[Math.max(0, i - 1)], b = C.pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    pts.push([C.pts[i][0] - (b[1] - a[1]) / L * o, C.pts[i][1] + (b[0] - a[0]) / L * o]);
  }
  for (let i = 1; i < n; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), orig = C.cum[i] - C.cum[i - 1] || 1;
    cum.push(cum[i - 1] + seg);
    if (seg / orig < 0.55) { bad.push(cum[i]); }                     // squeezed: the letters would bunch up here
  }
  return { pts, cum, len: cum[n - 1], bad };
}

// set one word alongside a swirl arm, following its curve: the letters run parallel to the arm, `off` away from it
function layoutAlong(text, fs, C, s0f, side, off, R, S) {
  const M = wordMetrics(text, S);
  const kk = fs / 100, track = S.wordTracking * fs, capH = M.capH * kk;
  const total = M.total * kk + track * (text.length - 1);
  const O = offsetCurve(C, side * off);                              // the line the word will sit on
  const s0 = s0f * O.len;
  if (s0 - total / 2 < 0 || s0 + total / 2 > O.len) { return null; }   // the word must fit along the arm
  if (O.bad.some(sb => sb > s0 - total / 2 - 6 && sb < s0 + total / 2 + 6)) { return null; }   // and the bend must not squeeze it
  const t0 = curveDir(O, s0, fs);
  const rd = (t0[0] < -0.05 || (Math.abs(t0[0]) <= 0.05 && t0[1] < 0)) ? -1 : 1;   // read left to right (or top to bottom), never upside down
  const letters = [], fp = [];
  for (let i = 0; i < text.length; i++) {
    const adv = M.adv[i] * kk, pre = M.pre[i] * kk + track * i;
    const s = s0 + rd * (-total / 2 + pre + adv / 2);                // this letter's place along the line
    const p = curveAt(O, s), t = curveDir(O, s, fs * 0.6), nx = -t[1], ny = t[0];
    const dr = (random() - 0.5) * 2 * 0.5 * (0.4 + 0.6 * R);         // the same hand-set wobble and turn as the ring words
    const rot = (random() - 0.5) * 2 * S.wordTilt * R;
    const ang = Math.atan2(rd * t[1], rd * t[0]) + rot;
    if (Math.cos(ang) < -0.15) { return null; }                      // never turned toward upside down
    letters.push({ ch: text[i], ang, wx: nx * dr, wy: ny * dr, x: p[0], y: p[1] });
    fp.push([p[0], p[1], 0.5 * Math.max(capH * (S.wordHeightPad || 1), adv) + 1.5]);
  }
  return { letters, fp, capH, total };
}

// how far a point is from the nearest swirl arm (the line through each arm's loops)
function distToPaths(paths, x, y) {
  let best = 1e9;
  for (const P of paths) {
    for (let i = 0; i + 1 < P.length; i++) {
      const ax = P[i][0], ay = P[i][1], bx = P[i + 1][0] - ax, by = P[i + 1][1] - ay;
      const t = constrain(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1), 0, 1);
      best = Math.min(best, Math.hypot(x - (ax + bx * t), y - (ay + by * t)));
    }
  }
  return best;
}

// Scatter the words. HAPPY's words replace the few loops under them (S.wordReplace);
// CONTENT's words only go where there is open space, never on or inside the swirls (and not near them either).
function addWords(out, c, cx, cy, S0, paths) {
  let S = S0;
  const R = c.rand, n = round(S0.words * c.words);
  const list = S0.wordList.slice();
  for (let i = list.length - 1; i > 0; i--) { const j = floor(random(i + 1)); [list[i], list[j]] = [list[j], list[i]]; }   // shuffled: no repeats until all are used
  const bandOf = d => S0.rings ? constrain(round((d - S0.ringStart) / S0.ringStep), 0, S0.rings + 1) : 0;
  const fontOrder = S0.wordFonts ? S0.wordFonts.slice() : null;                   // FREE: the fonts, shuffled, handed out one per word (so every font shows up)
  if (fontOrder) { for (let i = fontOrder.length - 1; i > 0; i--) { const j = floor(random(i + 1)); [fontOrder[i], fontOrder[j]] = [fontOrder[j], fontOrder[i]]; } }
  const alongArms = !S0.wordReplace && S0.wordAlign === 'arms' && paths;        // CONTENT: words follow the curves of the swirl arms
  const curves = alongArms ? paths.map(smoothCurve) : null;
  for (let k = 0, tries = 0; k < n && tries < n * 150; tries++) {
    const text = list[k % list.length];
    let w, d = 0, dir = 1;
    if (fontOrder) { S = Object.assign({}, S0, fontOrder[k % fontOrder.length]); }      // FREE: each word is set in a different font
    if (S.wordStraight) {
      const fs = lerp(S.wordSize[0], S.wordSize[1], Math.pow(random(), S.wordSizeBias)) * (S.wordScale || 1);
      w = layoutStraight(text, fs, random(PW), random(PH), R, S);
      w.fs = fs;
    } else if (alongArms) {
      const C = curves[floor(random(curves.length))];
      const s0 = random(0.1, 1), side = random() < 0.5 ? -1 : 1, off = random(S.wordOffset[0], S.wordOffset[1]);   // s0: how far along the arm, as a fraction
      const fs = lerp(S.wordSize[0], S.wordSize[1], Math.pow(random(), S.wordSizeBias));
      w = layoutAlong(text, fs, C, s0, side, off, R, S);
      if (!w) { continue; }
      w.fs = fs;
    } else {
      const a = random(TWO_PI); d = lerp(S.wordRange[0], S.wordRange[1], random());
      const fs = lerp(S.wordSize[0], S.wordSize[1], Math.pow(random(), S.wordSizeBias));   // any size in the range, wherever it lands
      dir = Math.sin(a) > 0 ? -1 : 1;                                // lower half reads the other way round, so words never sit upside down
      w = layoutWord(text, fs, d, a, dir, cx, cy, R, S);
      w.fs = fs;
    }
    if (w.fp.some(f => f[0] < f[2] + 4 || f[0] > PW - f[2] - 4 || f[1] < f[2] + 4 || f[1] > PH - f[2] - 4)) { continue; }   // stay on the panel
    let bx = 0, by = 0;                                              // a circle around the whole word: only marks near it need the careful test
    for (const f of w.fp) { bx += f[0] / w.fp.length; by += f[1] / w.fp.length; }
    let bound = 0;
    for (const f of w.fp) { bound = Math.max(bound, Math.hypot(f[0] - bx, f[1] - by) + f[2]); }
    const reach = bound + S.wordClear + 6;
    const near = out.filter(m => Math.hypot(m.x - bx, m.y - by) < reach + ((m.kind === 'spark' || m.kind === 'ray') ? m.len / 2 : m.r * (1 + 0.5 * m.ov)));
    let hit = [];
    if (S.wordReplace) {
      hit = near.filter(m => w.fp.some(f => gapTo(m, f[0], f[1]) <= f[2] + 2));               // everything this word would touch
      if (hit.some(m => m.kind === 'word' || (S.wordStraight ? (m.x === cx && m.y === cy) : m.band === 0))) { continue; }   // never the sun (or FREE's hub), never another word
      if (hit.filter(m => !m.kind).length > S.wordMaxLoops) { continue; }                    // too crowded: it would erase too much
    } else {
      if (near.some(m => w.fp.some(f => gapTo(m, f[0], f[1]) <= f[2] + S.wordClear))) { continue; }   // keep clear of every shape
      if (paths && w.fp.some(f => distToPaths(paths, f[0], f[1]) <= f[2] + S.wordArmClear)) { continue; }   // and out of the swirls
    }
    for (const m of hit) { out.splice(out.indexOf(m), 1); }                                  // (HAPPY) the word replaces them
    const mid = S.wordStraight ? { x: w.fp[0][0], y: w.fp[0][1] } : w.letters[floor(w.letters.length / 2)];   // (FREE: the exact middle of the word)
    const m = mkExtra('word', mid.x, mid.y, w.total / 2, S.inkWord + R * S.pressureInk * 0.5 * nz(k * 1.2, 66), S.wWord, bandOf(d));
    Object.assign(m, { text, fs: w.fs, d0: d, dir, letters: w.letters, fp: w.fp, capH: w.capH, halfH: w.capH / 2 + 2, set: S });
    if (S.wordStraight) {                                                                    // FREE: the word turns slowly about its own middle,
      m.spin = { cx: mid.x, cy: mid.y, a0: random(TWO_PI), rate: (random() < 0.5 ? -1 : 1) * random(S.wordSpin[0], S.wordSpin[1]) };
      const dd = dist(mid.x, mid.y, cx, cy) / dist(0, 0, PW / 2, PH / 2);                   // ... while it rides with the row it sits in
      m.band = Math.min(ROW_SPIN.free.bands - 1, Math.floor(constrain(dd, 0, 0.999) * ROW_SPIN.free.bands));
    }
    out.push(m); k++;
  }
}

// draw a word: every letter stands on its line, turned to follow the ring (or the swirl arm) it sits on
function drawWord(m, a) {
  const ctx = drawingContext, S = m.set;
  const g = Math.round(constrain(m.gray, 0, 255)), wc = COLOR_SET.on && m.cl ? m.cl.word : [g, g, g];
  ctx.save();
  ctx.font = wordFontCSS(m.fs, S); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const col = `rgba(${wc[0]},${wc[1]},${wc[2]},${a})`;
  if (S.wordOutline) { ctx.strokeStyle = col; ctx.lineWidth = m.w; ctx.lineJoin = 'round'; } else { ctx.fillStyle = col; }
  const sp = m.spin;
  if (sp) { ctx.translate(sp.cx + m.ox, sp.cy + m.oy); ctx.rotate(sp.a0 + radians(sp.rate) * wordClock); }   // FREE: the whole word turns about its middle
  for (const L of m.letters) {
    ctx.save();
    if (sp) { ctx.translate(L.x - sp.cx + L.wx, L.y - sp.cy + L.wy); } else { ctx.translate(L.x + m.ox + L.wx, L.y + m.oy + L.wy); }
    ctx.rotate(L.ang);
    if (S.wordOutline) { ctx.strokeText(L.ch, 0, m.capH / 2); } else { ctx.fillText(L.ch, 0, m.capH / 2); }
    ctx.restore();
  }
  ctx.restore();
}

// FREE's dots: a sparse sprinkle of tiny specks over the open space, kept clear of every loop and word
function addFreeDots(out, c, cx, cy) {
  const F = FREE_SET, R = c.rand, n = round(F.dots * c.density * c.extras);
  const loops = out.filter(m => !m.kind), maxD = dist(0, 0, PW / 2, PH / 2);
  randomSeed(seed * 100 + 8888);                                             // the dots have their own random stream, so the words coming
                                                                             // or going (L key, font loading) never reshuffle them
  for (let k = 0, tries = 0; k < n && tries < n * 80; tries++) {
    const x = random(6, PW - 6), y = random(6, PH - 6), d = dist(x, y, cx, cy) / maxD;
    let gap = 1e9, near = null;
    for (const m of loops) { const g = gapTo(m, x, y); if (g < gap) { gap = g; near = m; } }
    let r = random(F.dotSize[0], F.dotSize[1]) * (1 + 0.3 * R * nz(k * 1.3, 91));
    r = Math.max(0.8, Math.min(r, F.dotMaxFrac * near.r));                   // never as big as the loop beside it
    if (gap < r + F.dotClear) { continue; }
    if (out.some(m => m.kind === 'dot' && Math.hypot(x - m.x, y - m.y) - m.r - r < F.dotSpacing)) { continue; }   // sparse: dots keep well apart
    const dot = mkExtra('dot', x, y, r, lerp(F.inkDot[0], F.inkDot[1], d) + R * F.pressureInk * 0.4 * nz(k * 0.8, 92), 1,
                        Math.min(ROW_SPIN.free.bands - 1, Math.floor(constrain(d, 0, 0.999) * ROW_SPIN.free.bands)));   // rides with its row, like the loops
    dot.fixed = !F.dotPush;
    out.push(dot);
    k++;
  }
  for (let i = out.length - 1; i >= 0; i--) {                                // any dot that landed too close to a word is dropped
    const d = out[i];
    if (d.kind === 'dot' && out.some(w => w.kind === 'word' && gapTo(w, d.x, d.y) < d.r + F.dotClear)) { out.splice(i, 1); }
  }
}

// CONTENT's dots: tiny specks spread over the open space. A dot grows the closer it is to a swirl,
// but it never gets bigger than a fraction (dotMaxFrac) of the swirl shape beside it, so the swirls stay the biggest marks.
function addContentDots(out, c, cx, cy) {
  const C = CONTENT_SET, R = c.rand, n = round(C.dots * c.density * c.extras);
  const shapes = out.filter(m => !m.kind);                                   // the swirl's loops (and the hub rings)
  randomSeed(seed * 100 + 7777);                                             // the dots have their own random stream, so the words coming
                                                                             // or going (L key, font loading) never reshuffle them
  for (let k = 0, tries = 0; k < n && tries < n * 60; tries++) {
    let x, y;
    if (random() < C.dotNearShare) {                                         // some dots are scattered right around the swirls ...
      const m = shapes[floor(random(shapes.length))], a = random(TWO_PI), g = random(3, C.dotReach);
      x = m.x + cos(a) * (m.r * (1 + 0.5 * m.ov) + g); y = m.y + sin(a) * (m.r * (1 + 0.5 * m.ov) + g);
    } else { x = random(PW); y = random(PH); }                               // ... the rest are spread across the whole panel
    if (x < 3 || x > PW - 3 || y < 3 || y > PH - 3) { continue; }
    let gap = 1e9, near = null;
    for (const m of shapes) { const g = gapTo(m, x, y); if (g < gap) { gap = g; near = m; } }
    const t = constrain(1 - gap / C.dotReach, 0, 1);                         // 0 = far from every swirl, 1 = right beside one
    let r = lerp(C.dotSize[0], C.dotSize[1], Math.pow(t, C.dotCurve)) * (1 + R * C.dotVar * nz(k * 1.3, 71));
    r = Math.min(r, C.dotMaxFrac * near.r);                                  // never as big as the swirl shape beside it
    r = Math.max(r, 0.6);
    if (gap < r + C.dotClear) { continue; }                                  // keep clear of the swirl's loops
    if (out.some(m => m.kind === 'dot' && Math.hypot(x - m.x, y - m.y) - m.r - r < C.dotSpacing)) { continue; }   // spread out: dots keep their distance
    const dot = mkExtra('dot', x, y, r, lerp(C.inkDot[1], C.inkDot[0], t) + R * C.pressureInk * 0.4 * nz(k * 0.8, 72), 1, 0);
    dot.fixed = !C.dotPush;                                                  // dotPush false: the dots ignore the mouse
    out.push(dot);
    k++;
  }
  for (let i = out.length - 1; i >= 0; i--) {                                // finally, any dot that landed too close to a word is dropped
    const d = out[i];
    if (d.kind === 'dot' && out.some(w => w.kind === 'word' && gapTo(w, d.x, d.y) < d.r + C.dotClear)) { out.splice(i, 1); }
  }
}

// CONTENT: four arms crossing at a hub plus the extra swirl arms, equal steps, loops grow slowly; alternate arms fade.
// SWIRL curls each arm as it travels outward (0 = straight arms).
function makeContent(c) {
  const C = CONTENT_SET, R = c.rand, out = [];
  const cx = PW / 2 + R * C.hubDrift * nz(2.5, 3.5);
  const cy = PH * C.centerY + R * C.hubDrift * nz(5.5, 7.5);
  out.push(mk(cx, cy, C.hubOuterSize, 0, C.inkHub, C.wHubOuter));
  out.push(mk(cx, cy, C.hubInnerSize, 0, C.inkHub, C.wHubInner));
  const arms = [-C.armAngle, C.armAngle, PI - C.armAngle, PI + C.armAngle, ...C.extraArms];   // the four crossing arms, then the extra swirls
  const n = round(C.loopsPerArm * c.density);
  const paths = [];                                                        // the line through each arm's loops (words follow these)
  arms.forEach((baseAngle, ai) => {
    const path = [[cx, cy]]; paths.push(path);
    const a = baseAngle + R * C.armTilt * nz(ai * 3.7 + 2, 9);              // each arm tilts a little differently
    const reach = C.armLength * (1 + R * C.armLengthVar * nz(ai * 5.1 + 4, 13));
    for (let k = 1; k <= n; k++) {
      const t = k / n, e = pow(t, C.spacingCurve);
      const d = C.armStart + e * reach;
      const r = (C.sizeStart + e * C.sizeGrowth) * (1 + R * C.sizeVar * nz(k * 0.9 + ai * 8, 17));
      const gray = lerp(C.inkNear, C.inkFar, t * (ai % 2 === 0 ? 1 : C.armFadeAlt))
                   + R * C.pressureInk * nz(k * 0.7 + ai * 6, 23);
      const jx = randomGaussian() * C.positionWobble * c.jitter;
      const jy = randomGaussian() * C.positionWobble * c.jitter;
      const aa = a + SWIRL[wi] * e;                 // the arm curls as it travels outward
      const side = R * C.waveAmount * nz(k * 0.45 + ai * 10, 29);           // slow sideways wave along the arm
      const m = mk(cx + cos(aa) * d + jx + cos(aa + HALF_PI) * side,
                   cy + sin(aa) * d + jy + sin(aa + HALF_PI) * side,
                   r, c.open * C.openAmount * t, gray, C.wLoop);
      ovalize(m, C, c, cx, cy);
      path.push([m.x, m.y]);
      const missing = R > 0 && noise(k * 0.8 + ai * 21, 33) > C.gapThreshold;
      if (!missing) { out.push(m); }
    }
  });
  if (c.words > 0) addWords(out, c, cx, cy, C, paths);                         // words alongside the swirl arms (added after, so no loop moves)
  addContentDots(out, c, cx, cy);                                              // then the dots, kept clear of everything
  return out;
}

// FREE: loops spread with space between them (no two touch); the farther from the hub,
// the more open, the lighter, and some run off the panel
function makeFree(c) {
  const F = FREE_SET, R = c.rand, out = [], maxD = dist(0, 0, PW / 2, PH / 2);
  const cx = PW / 2 + R * F.hubDrift * nz(3.5, 1.5);
  const cy = PH * F.centerY + R * F.hubDrift * nz(6.5, 8.5);
  out.push(mk(cx, cy, F.hubOuterSize, 0, F.inkHub, F.wHubOuter));
  out.push(mk(cx, cy, F.hubInnerSize, 0, F.inkHub, F.wHubInner));
  const n = round(F.loopCount * c.density), minGap = F.minGap / sqrt(c.density);
  let tries = 0;
  while (out.length < n + 2 && tries < F.maxTries) {
    tries++;
    const x = random(-F.edgeOverflow, PW + F.edgeOverflow), y = random(-F.edgeOverflow, PH + F.edgeOverflow);
    const d = dist(x, y, cx, cy) / maxD;                  // 0 at the hub, 1 at the far corner
    const base = random(F.sizeMin, F.sizeMax + F.sizeMaxPerJitter * c.jitter);
    // smooth patches: some areas are busy, some are left empty, and loop size changes patch to patch
    const patch = noise(x * F.clusterScale + 11, y * F.clusterScale + 23);
    if (R > 0 && patch < F.emptyBelow * (0.5 + 0.5 * R)) continue;
    const r = base * (1 + R * F.sizeVar * nz(x * 0.01 + 5, y * 0.01 + 5, 2));
    if (out.some(m => dist(m.x, m.y, x, y) < minGap + m.r + r)) continue;
    const outerMix = constrain((d - 0.25) / 0.5, 0, 1);               // 0 near the hub, 1 far out
    const size = r * (1 + F.outerSizeVar * outerMix * (2 * hash01(x, y) - 1));   // outer loops vary in size
    const m = mk(x, y, size, d * F.openGain * c.open,
                 lerp(F.inkNear, F.inkFar, d) + R * F.pressureInk * nz(x * 0.02, y * 0.02, 4),
                 F.wLoop * (1 + R * F.pressureW * nz(x * 0.03, y * 0.03, 6)));
    if (R > 0) faceOutward(m, cx, cy, R * F.faceOutward);
    ovalize(m, F, c, cx, cy);
    m.band = Math.min(ROW_SPIN.free.bands - 1, Math.floor(constrain(d, 0, 0.999) * ROW_SPIN.free.bands));   // row = how far from the hub
    out.push(m);
  }
  if (c.words > 0) addWords(out, c, cx, cy, F, null);                  // FREE's words go in last, so no loop moves
  addFreeDots(out, c, cx, cy);                                         // then a sparse sprinkle of dots
  return out;
}

// turn an open loop so the gap in it points away from the hub (like a mark being released)
function faceOutward(m, cx, cy, strength) {
  const turns = lerp(1.4, 0.6, m.open);
  const want = atan2(m.y - cy, m.x - cx) - PI * (1 + turns);
  m.a0 += atan2(sin(want - m.a0), cos(want - m.a0)) * constrain(strength, 0, 1);
}

// give a loop its own roundness: a random pick somewhere on the spectrum from a perfect circle (0)
// to a stretched oval (ovalMax). It uses hash01, so the layout, sizes and everything else stay exactly
// where they were: only the shape of each loop changes. Hub rings are never passed in, so they stay circles.
function ovalize(m, S, c, cx, cy) {
  if (c.oval <= 0) return;                                          // V dial at 0: all perfect circles
  const level = Math.pow(hash01(m.x * 1.7 + 3, m.y * 2.3 + 9), S.ovalBias);   // this loop's place on the spectrum, 0 to 1
  m.ov = c.oval * S.ovalMax * level;                                // 0 = circle, bigger = longer oval
  const lean = hash01(m.y * 1.3 + 5, m.x * 0.7 + 1) * PI;           // a random lean...
  const away = atan2(m.y - cy, m.x - cx);                           // ...or pointing away from the hub
  m.tilt = lean + atan2(sin(2 * (away - lean)), cos(2 * (away - lean))) / 2 * S.ovalAlign;
}

// ---------- the mark: a hand-drawn loop ----------
// open = 0 closed spiral loop (about 1.4 turns), open = 1 a loose open arc (about 0.6 turns)
// ov = 0 a circle, ov > 0 an oval (same area, so it still reads as the same size) turned by tilt
function mk(x, y, r, open, gray, w) {
  return { x, y, r, open: constrain(open, 0, 1), gray, w, ov: 0, tilt: 0, band: 0,
           ox: 0, oy: 0, vx: 0, vy: 0, ex: 0,                 // how far the mouse has pushed it, its speed, how excited it is
           a0: random(TWO_PI), wob: random(0.04, 0.12), ph: random(TWO_PI) };
}

// HAPPY's extras: a spark is a short hand-drawn stroke bent a little; a dot is a solid speck;
// a ray (on the sun hub) is like a spark, but the long ones wave like a flickering flame
function drawExtra(m, a) {
  if (m.kind === 'word') { drawWord(m, a); return; }
  noFill(); inkStroke(m, a);
  strokeCap(ROUND);
  const cx = m.x + m.ox, cy = m.y + m.oy;
  if (m.kind === 'dot') { strokeWeight(Math.max(1.6, m.r * 2)); point(cx, cy); return; }
  strokeWeight(m.w);
  const dx = Math.cos(m.dir), dy = Math.sin(m.dir), h = m.len / 2;
  const N = m.wave ? 14 : 8;
  beginShape();
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = (t - 0.5) * 2;
    let off = m.bend * m.len * 0.5 * (1 - u * u);                              // a gentle bow across the middle
    if (m.wave) off += m.wave * m.len * Math.sin(t * TWO_PI) * (0.35 + 0.65 * t);   // flame: a wavy S that grows toward the tip
    vertex(cx + dx * h * u - dy * off, cy + dy * h * u + dx * off);
  }
  endShape();
}

// a sphere: a soft shaded ball under the hand-drawn line. The light comes from one fixed spot, so the highlight
// sits toward it and the far rim is the darkest; while the image rotates the light stays put and the ball rolls under it.
function drawSphere(m, a) {
  const S = SPHERE_SET;
  if (!S.on || m.flat || m.r < S.minR) { return; }
  const ctx = drawingContext, oval = m.ov > 0, r = m.r * S.size;
  const g = Math.round(constrain(m.gray * S.inkDark, 0, 255)), cl = COLOR_SET.on && m.cl ? m.cl : null;
  const bc = cl ? cl.body : [g, g, g], ec = cl ? cl.edge : [g, g, g];     // the ball's body and its shadowed rim (grays with color off)
  const mid = S.shadeMid + (cl ? COLOR_SET.bodyTint * cl.p : 0), edge = S.shadeEdge * (cl ? 0.85 + 0.3 * cl.p : 1);
  const la = S.light - (S.spin ? spinNow : 0) - (oval ? m.tilt : 0);              // the light's direction in this ball's own frame
  const lx = Math.cos(la), ly = Math.sin(la);
  ctx.save();
  ctx.translate(m.x + m.ox, m.y + m.oy);
  if (oval) { ctx.rotate(m.tilt); ctx.scale(Math.sqrt(1 + m.ov), 1 / Math.sqrt(1 + m.ov)); }
  if (S.solid) {                                                                 // paper under the shading: the ball reads as solid
    const pb = cl ? cl.bg : [244, 243, 239];                                      // the ball is filled with its own background
    ctx.fillStyle = `rgba(${pb[0]},${pb[1]},${pb[2]},${a})`;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.fill();
  }
  const gr = ctx.createRadialGradient(lx * r * S.lightShift, ly * r * S.lightShift, r * 0.05, lx * r * 0.08, ly * r * 0.08, r);
  const lc = cl ? cl.light : bc, la0 = cl ? COLOR_SET.lightTint * (0.5 + 0.5 * cl.p) : 0;                 // the highlight: a light tint of the hue
  gr.addColorStop(0, `rgba(${lc[0]},${lc[1]},${lc[2]},${la0 * a})`);
  gr.addColorStop(0.4, `rgba(${bc[0]},${bc[1]},${bc[2]},${mid * a})`);
  gr.addColorStop(1, `rgba(${ec[0]},${ec[1]},${ec[2]},${edge * a})`);
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.fill();
  ctx.restore();
}

function drawLoop(m, a = 1) {                    // a = how visible this loop is (1 = normal, 0 = gone), used by the fades
  if (a <= 0.004) return;
  if (m.kind) { drawExtra(m, a); return; }
  drawSphere(m, a);
  const turns = lerp(1.4, 0.6, m.open);
  const steps = max(10, floor(26 * turns));
  const oval = m.ov > 0, sx = oval ? Math.sqrt(1 + m.ov) : 1, sy = 1 / sx;
  const ct = Math.cos(m.tilt), st = Math.sin(m.tilt);
  noFill(); inkStroke(m, a);
  strokeWeight(m.w); strokeCap(ROUND);
  beginShape();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, ang = m.a0 + t * turns * TWO_PI;
    const rr = m.r * (1 - 0.18 * t) * (1 + m.wob * sin(ang * 2 + m.ph));
    let px = cos(ang) * rr, py = sin(ang) * rr;
    if (oval) { px *= sx; py *= sy; const qx = px * ct - py * st; py = px * st + py * ct; px = qx; }   // stretch, then turn
    vertex(m.x + m.ox + px, m.y + m.oy + py);
  }
  endShape();
}

// ---------- drawing (clips marks to the panel so they can run off the edge) ----------
function drawPanel(marks, border, angle, rows, fade) {
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(0, 0, PW, PH);
  drawingContext.clip();
  const pv = SPIN_PIVOT === 'panel' ? { x: PW / 2, y: PH / 2 } : { x: marks[0].x, y: marks[0].y };   // marks[0] is the hub
  if (angle && rows) {                               // rows turn at different speeds: draw one row at a time
    rows.forEach((f, b) => {
      push();
      translate(pv.x, pv.y); rotate(angle * f); translate(-pv.x, -pv.y);
      for (const m of marks) { if (m.band === b) { spinNow = angle * f; drawLoop(m, fade ? fade(m) : 1); } }
      pop();
    });
  } else {
    push();
    if (angle) {                                     // rotation animation: turn the loops, not the frame
      translate(pv.x, pv.y); rotate(angle); translate(-pv.x, -pv.y);
    }
    spinNow = angle || 0;
    for (const m of marks) { drawLoop(m, fade ? fade(m) : 1); }
    pop();
  }
  drawingContext.restore();
  if (border) { noFill(); stroke(0, 40); strokeWeight(1); rect(0, 0, PW, PH); }
}

// ---------- keys ----------
function invalidate() { marks = [null, null, null]; }      // rebuild the loops on the next frame
// speed up (+1), slow down (-1) or reset (0) the pattern on screen (all three in the "A" view)
function changeSpeed(dir) {
  const shown = view === 3 ? [0, 1, 2] : [view];
  shown.forEach(i => { speedStep[i] = dir === 0 ? START_SPEED_STEP : constrain(speedStep[i] + dir, 0, SPEED_STEPS.length - 1); });
}
// switch what is on screen. Between single patterns the old one fades out as the new one fades in;
// when the layout itself changes (one pattern <-> all three) everything starts blank and fades in.
function setView(v) {
  if (v === view) return;
  const layoutChange = (v === 3) !== (view === 3);
  view = v;
  resizeCanvas(canvasW(), PANEL_PX); applyFit();
  if (layoutChange) vis.fill(0);
  fadeClock = millis();                                  // the fade starts counting from now
  updateLoop();
}
function stepView(dir) { setView(view === 3 ? (dir > 0 ? 0 : 2) : (view + dir + 3) % 3); }   // left / right arrow keys

function keyPressed() {
  const k = key.toLowerCase();
  if (k === ' ' || k === 'g') { seed = floor(Math.random() * 99999) + 1; invalidate(); redraw(); return false; }   // regenerate
  else if (k === 'r') { seed++; invalidate(); }
  else if (k === 'd') { di = (di + 1) % DENSITY.length; invalidate(); }
  else if (k === 'j') { ji = (ji + 1) % JITTER.length; invalidate(); }
  else if (k === 'o') { oi = (oi + 1) % OPENNESS.length; invalidate(); }
  else if (k === 'w') { wi = (wi + 1) % SWIRL.length; invalidate(); }
  else if (k === 'n') { ri = (ri + 1) % RANDOMNESS.length; invalidate(); }
  else if (k === 'v') { vi = (vi + 1) % OVALNESS.length; invalidate(); }
  else if (k === 'e') { ei = (ei + 1) % SPARKLE.length; invalidate(); }     // sparks and specks: none / normal / lots
  else if (k === 'l') { wl = (wl + 1) % WORDS.length; invalidate(); }       // words: none / some / lots
  else if (k === 'c') { COLOR_SET.on = !COLOR_SET.on; }                       // color on / off (the layout stays exactly the same)
  else if (k === 'p') { SPHERE_SET.on = !SPHERE_SET.on; invalidate(); }     // spheres on / off
  else if (k === 'u') { HAPPY_SET.sunHub = !HAPPY_SET.sunHub; invalidate(); }   // HAPPY's hub: sketched sun <-> the old ring stack
  else if (k === 't') { spinning = !spinning; updateLoop(); }
  else if (k === 'h') { hoverOn = !hoverOn; wakeHover(); }             // mouse push on / off (loops settle back home)
  else if (k === 'arrowright') { stepView(1); return false; }          // next pattern (fades)
  else if (k === 'arrowleft') { stepView(-1); return false; }          // previous pattern (fades)
  else if (k === 'y') spinDir = -spinDir;
  else if (k === 'b') rowsApart = !rowsApart;
  else if (k === 'k') rsi = (rsi + 1) % ROW_SPREAD.length;
  else if (k === ']' || k === '=' || k === '+') changeSpeed(1);       // faster
  else if (k === '[' || k === '-' || k === '_') changeSpeed(-1);      // slower
  else if (k === '0') changeSpeed(0);                                  // back to the starting speed
  else if (k === 'x') { angles.fill(0); wordClock = 0; }
  else if (k === '1' || k === '2' || k === '3') setView(int(k) - 1);
  else if (k === 'a') setView(3);
  else if (k === 's') {
    const name = view === 3 ? 'all' : STATES[view].file;
    const rot = view === 3 ? '' : `_rot${Math.round(((degrees(angles[view]) % 360) + 360) % 360)}`;
    capturing = true; draw();                  // draw a clean copy without captions or borders
    saveCanvas(`${name}_seed${seed}_d${di}_j${ji}_o${oi}_w${wi}_n${ri}_v${vi}_e${ei}_l${wl}_p${SPHERE_SET.on ? 1 : 0}_c${COLOR_SET.on ? 1 : 0}_u${HAPPY_SET.sunHub ? 1 : 0}${rot}`, 'png');
    capturing = false; draw();                 // put the captions back
    return;
  }
  else return;
  redraw();
}
