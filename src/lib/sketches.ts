import clockPalettes from "../../public/sketches/clocks/assets/pallettes.json";

/**
 * The p5.js sketches played at /p5/. Each one's files live in
 * `public/sketches/<slug>/` (see scripts/import-sketch.mjs); this list says
 * what to call them and where they came from. Shown newest first.
 */
export interface Sketch {
  /** Folder in public/sketches/ and URL at /p5/<slug>/. */
  slug: string;
  title: string;
  description: string;
  /** When it was first made, ISO date. */
  created: string;
  /** Where the code lives: the GitHub repo or the p5.js editor sketch. */
  source: string;
  /**
   * The GitHub repo this sketch stands in for, when `source` isn't it (the
   * code here came from the editor, but the repo had a page of its own).
   */
  repo?: string;
  /**
   * Versions of the same idea, picked in the sketch's side panel: each a
   * subfolder of the sketch's folder with its own index.html, maybe with URL
   * parameters. The first one opens by default.
   */
  variants?: Variant[];
  /**
   * Settings the sketch reads from its URL (getURLParams()), shown in its side
   * panel: changing one reloads the sketch with the new value.
   */
  options?: SketchOption[];
}

export interface Variant {
  /** ?v= in the page's URL. */
  id: string;
  name: string;
  /** Subfolder of public/sketches/<slug>/. */
  path: string;
  /** URL parameters this version adds, e.g. "stars=true". */
  query?: string;
}

/** A URL parameter of the sketch, with the control that sets it. */
export type SketchOption =
  | { type: "toggle"; param: string; label: string }
  | { type: "palette"; param: string; label: string; palettes: string[][] }
  /** Free text, e.g. a link. `last`: the sketch reads it raw, as everything after "<param>=". */
  | { type: "text"; param: string; label: string; placeholder?: string; last?: boolean };

const EDITOR = "https://editor.p5js.org/CatalaHD/sketches";
const GITHUB = "https://github.com/AleixFerre";

const LIST: Sketch[] = [
  // --- from GitHub repos ----------------------------------------------------------------
  {
    slug: "three-body-problem",
    title: "Three-Body Problem",
    description: "Three bodies pulling on each other under gravity: no closed-form answer, just chaos to watch unfold.",
    created: "2024-07-03",
    source: `${GITHUB}/three-body-problem`,
  },
  {
    slug: "raytracing",
    title: "Raytracing",
    description: "Rays fired from the mouse bounce around a stadium-shaped mirror. Sliders set how many rays and how many bounces.",
    created: "2024-03-23",
    source: `${GITHUB}/p5-raytracing`,
  },
  {
    slug: "sand-simulator",
    title: "Sand Simulator",
    description: "Falling sand: hold the mouse down to pour. Keys 1, 2 and 3 pick sand, water or wall; 4 digs instead.",
    created: "2024-03-01",
    source: `${GITHUB}/p5-sand-simulator`,
  },
  {
    slug: "opposite-temperatures",
    title: "World Opposite Temperature Theorem",
    description: "Somewhere on Earth two opposite points always share the same temperature: the theorem drawn on a spinning globe with a shader.",
    created: "2024-01-18",
    source: `${GITHUB}/world-opposite-temperature-theorem`,
  },
  {
    slug: "bezier",
    title: "Bézier Curves",
    description: "A cubic Bézier curve built the De Casteljau way, by interpolating between lerps, while its four control points drift.",
    created: "2023-03-05",
    source: `${GITHUB}/bezier-p5`,
  },
  {
    slug: "cardioids",
    title: "Cardioids",
    description: "Three ways to draw a cardioid: a pencil of lines, a circle rolling around another, and a pencil of circles.",
    created: "2020-08-12",
    source: `${GITHUB}/Cardioids`,
    variants: [
      { id: "lines", name: "Pencil of lines", path: "v1_Lines" },
      { id: "rolling-circle", name: "Rolling circle", path: "v2_Roll" },
      { id: "circles", name: "Pencil of circles", path: "v3_Circles" },
    ],
  },
  {
    slug: "rocks-game",
    title: "Rocks Game",
    description: "A tiny puzzle game: walk with the arrow keys and push the rocks to the finish.",
    created: "2020-08-11",
    source: `${GITHUB}/Rocks-Game`,
  },
  {
    slug: "clocks",
    title: "Clocks",
    description: "Stylised clocks to... well... see the time: six scenes, a choice of palettes and your own background image.",
    created: "2020-07-31",
    source: `${GITHUB}/Clocks`,
    variants: [
      { id: "simple", name: "Simple", path: "Simple" },
      { id: "starfield", name: "Starfield", path: "Starfield", query: "stars=false" },
      { id: "starfield-glow", name: "Starfield glow", path: "Starfield", query: "stars=true" },
      { id: "snow", name: "Snow", path: "Snow" },
      { id: "fireworks", name: "Fireworks", path: "Fireworks", query: "heart=false" },
      { id: "heart-fireworks", name: "Heart fireworks", path: "Fireworks", query: "heart=true" },
    ],
    // What the repo's own menu page (clocks/index.html) used to pass to each clock.
    options: [
      { type: "palette", param: "id", label: "Palette", palettes: clockPalettes.pallettes },
      { type: "toggle", param: "smooth", label: "Smooth seconds" },
      { type: "toggle", param: "ampm", label: "12-hour clock" },
      { type: "toggle", param: "image", label: "Numbered dial" },
      { type: "toggle", param: "date", label: "Show the date" },
      { type: "text", param: "imgLink", label: "Background image", placeholder: "https://….jpg or .png", last: true },
    ],
  },
  {
    slug: "loading-arcs",
    title: "Loading Arcs",
    description: "Arcs chasing each other round a circle, like an endless loading screen. Sliders for speed, thickness and spacing, and a choice of palettes.",
    created: "2020-07-30",
    source: `${GITHUB}/Loading-Arcs`,
  },
  {
    slug: "beautiful-trees",
    title: "Beautiful Trees",
    description: "A recursive fractal tree: set its angle, height, steps and branches, or let randomness and noise grow a wilder one.",
    created: "2020-07-25",
    source: `${GITHUB}/Beautiful-Trees`,
  },

  // --- from the p5.js editor -------------------------------------------------------------
  {
    slug: "intersecting-lines",
    title: "Intersecting Lines",
    description: "Two noisy curves around a circle and the points where they cross, next to the globe they were later wrapped around.",
    created: "2024-01-15",
    source: `${EDITOR}/Wu7vKNqbj`,
  },
  {
    slug: "random-lines",
    title: "Random Lines",
    description: "Lines sweeping across the canvas at an angle, bouncing back as they go: a generated background.",
    created: "2023-07-13",
    source: `${EDITOR}/U_6ewFvrS`,
  },
  {
    slug: "lerp",
    title: "Lerp",
    description: "A point sliding from one side to the other with lerp(), leaving a trail of dots, over and over.",
    created: "2022-05-18",
    source: `${EDITOR}/-pr4MgEOp`,
  },
  {
    slug: "dot-grid",
    title: "Dot Grid",
    description: "A plain grid of white dots on black, first made to be saved as an image.",
    created: "2022-03-09",
    source: `${EDITOR}/pUy6rJJpy`,
  },
  {
    slug: "random-in-a-circle",
    title: "Random Points in a Circle",
    description: "Ten thousand random points, three ways: in a square, in a circle with a random radius (they crowd the centre), and evenly spread with √random().",
    created: "2021-09-19",
    source: `${EDITOR}/7YEzk5qkx`,
    variants: [
      { id: "square", name: "Square", path: "square" },
      { id: "random-radius", name: "Random radius", path: "polar" },
      { id: "uniform", name: "Uniform", path: "uniform" },
    ],
  },
  {
    slug: "function-plot",
    title: "Function Plot",
    description: "The hyperbola y = −10 / (x − a), plotted point by point: its asymptote x = a follows the mouse across the axes.",
    created: "2021-08-13",
    source: `${EDITOR}/AFj4fo206`,
  },
  {
    slug: "growing-circle",
    title: "Growing Circle",
    description: "A triangle that gains sides as you move the mouse right, until it becomes a circle.",
    created: "2021-07-28",
    source: `${EDITOR}/C2j_e5b4K`,
  },
  {
    slug: "10-print",
    title: "10 PRINT",
    description: "The classic one-line maze: every cell gets a random / or \\. Drawn cell by cell, or all at once (restart for a new maze).",
    created: "2020-08-17",
    source: `${EDITOR}/o1mqzJl60`,
    variants: [
      { id: "step-by-step", name: "Step by step", path: "step-by-step" },
      { id: "all-at-once", name: "All at once", path: "all-at-once" },
    ],
  },
  {
    slug: "figures",
    title: "Figures",
    description: "Polygons from a triangle to a nonagon, nested around the centre: an attempt at recreating an InfinityLoop GIF.",
    created: "2020-07-29",
    source: `${EDITOR}/hS3w7roZU`,
  },
  {
    slug: "lorenz-attractor",
    title: "Lorenz Attractor",
    description: "The chaotic Lorenz system in 3D. Drag to orbit around it; add noise or a cycling hue from the controls.",
    created: "2020-07-26",
    source: `${EDITOR}/zXC_WD0S3`,
    repo: "Lorenz-Attractor",
  },
  {
    slug: "word-search-generator",
    title: "Word Search Generator",
    description: "Type your words and get a random word search board, ready to print or save.",
    created: "2020-07-22",
    source: `${EDITOR}/1cSFvJQgN`,
    repo: "Word-Search-Generator",
  },
];

export const SKETCHES = LIST.toSorted((a, b) => b.created.localeCompare(a.created));

/**
 * Repos whose project now lives here: the index leaves them out, and their own
 * GitHub Pages site is no longer needed.
 */
export const SKETCH_REPOS = SKETCHES.flatMap((sketch) => {
  const fromSource = sketch.source.match(/^https:\/\/github\.com\/[^/]+\/([^/]+)/)?.[1];
  return [sketch.repo ?? fromSource].filter((repo): repo is string => Boolean(repo));
});

export const sketchUrl = (sketch: Sketch) => `/p5/${sketch.slug}/`;
/** The page the player frames: the sketch's own, or one of its versions' (without its parameters). */
export const sketchFrame = (sketch: Sketch, variant = sketch.variants?.[0]) =>
  `/sketches/${sketch.slug}/${variant ? `${variant.path}/` : ""}index.html`;
export const sketchThumb = (sketch: Sketch) => `/sketches/${sketch.slug}/thumb.jpg`;
export const sourceLabel = (sketch: Sketch) =>
  sketch.source.includes("github.com") ? "GitHub" : "p5.js editor";
