// Loaded by every sketch in this folder (scripts/import-sketch.mjs adds it), so
// any sketch, whatever size it asked for, fills the /p5/ viewer's frame:
//
// - the canvas is centred and scaled, keeping its shape, to the space left;
// - whatever else the sketch puts on the page (sliders, checkboxes, buttons,
//   text) moves to a side panel, or below the canvas in a tall frame, styled
//   like the site. Its own <h1> is hidden: the viewer already shows the title.
//
// p5 maps the mouse through the canvas' on-screen size, so input still works,
// and moving an element keeps its listeners, so the controls do too.
//
// Scaling a 400×400 canvas up to the frame would blur it, so p5 draws at the
// density the frame shows it at instead (see sharpen below).
(() => {
  sharpen();

  /**
   * Makes createCanvas() pick the pixel density at which the canvas, fitted to
   * the frame or to the whole screen (fullscreen), has a canvas pixel per
   * screen pixel. Set at creation, before the sketch draws anything, so
   * sketches that never clear keep their drawing. A sketch that calls
   * pixelDensity() itself keeps its own choice (pixels[] math can depend on
   * it). Capped at about 4K worth of pixels.
   */
  function sharpen() {
    const proto = window.p5?.prototype;
    if (!proto?.createCanvas || !proto.pixelDensity) return;
    const ownDensity = proto.pixelDensity;
    const ownCreate = proto.createCanvas;
    let sketchChose = false;
    let setting = false;
    proto.pixelDensity = function (value) {
      if (value !== undefined && !setting) sketchChose = true;
      return ownDensity.apply(this, arguments);
    };
    proto.createCanvas = function (width, height) {
      const result = ownCreate.apply(this, arguments);
      // So fit() can ask this sketch its density, in instance mode too.
      const elt = this._renderer?.elt ?? this.canvas;
      if (elt) elt.__p5 = this;
      if (!sketchChose && width > 0 && height > 0) {
        const room = [Math.max(innerWidth, screen.width), Math.max(innerHeight, screen.height)];
        const fill = Math.min(room[0] / width, room[1] / height) * (devicePixelRatio || 1);
        const cap = Math.sqrt((3840 * 2160) / (width * height));
        const density = Math.max(1, Math.min(Math.ceil(fill * 4) / 4, cap));
        setting = true;
        try {
          if (Math.abs(this.pixelDensity() - density) > 0.01) this.pixelDensity(density);
        } finally {
          setting = false;
        }
      }
      return result;
    };
  }

  const style = document.createElement("style");
  style.textContent = `
    /* "html body" and "html #id": above whatever the sketch's own style.css says. */
    html, html body { margin: 0; padding: 0; height: 100%; overflow: hidden; background: #0d0d16; }
    html body {
      display: grid;
      place-items: stretch;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      color: #d9d6e6;
      font: 14px/1.45 system-ui, sans-serif;
      accent-color: #a078ff;
    }
    html #p5-stage {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-width: 0; min-height: 0; margin: 0; overflow: hidden;
    }
    #p5-stage > * { flex: none; margin: 0; }
    #p5-stage canvas { display: block; }
    #p5-controls { display: none; }
    body.has-controls #p5-controls {
      display: flex; flex-direction: column; gap: 10px;
      padding: 18px; overflow: auto;
      background: #14141f; border-left: 1px solid #ffffff14;
    }
    html body.has-controls { grid-template: minmax(0, 1fr) / minmax(0, 1fr) clamp(200px, 30%, 300px); }
    @media (max-aspect-ratio: 5/4) {
      html body.has-controls { grid-template: minmax(0, 1fr) minmax(0, max-content) / minmax(0, 1fr); }
      body.has-controls #p5-controls { max-height: 42vh; border-left: 0; border-top: 1px solid #ffffff14; }
    }
    #p5-controls, #p5-controls * { box-sizing: border-box; }
    /* The panel scrolls instead: its column would otherwise squash what doesn't fit. */
    #p5-controls > * { flex: none; }
    #p5-controls h1 { display: none; }
    #p5-controls :where(button, select, input:not([type=range], [type=checkbox], [type=radio], [type=color], [type=file])) {
      font: inherit; color: inherit; background: #ffffff0d;
      border: 1px solid #ffffff1f; border-radius: 8px; padding: 5px 10px;
    }
    #p5-controls button { cursor: pointer; }
    #p5-controls button:hover { border-color: #a078ff99; }
    /* Sliders: a thin rail filled in violet up to the value (--fill, set by fillSliders()), white thumb. */
    #p5-controls input[type=range] {
      -webkit-appearance: none; appearance: none;
      width: 100%; height: 20px; margin: 2px 0; padding: 0;
      background: transparent; cursor: pointer;
    }
    #p5-controls input[type=range]:focus { outline: none; }
    #p5-controls input[type=range]::-webkit-slider-runnable-track {
      height: 4px; border-radius: 999px;
      background: linear-gradient(to right, #a078ff var(--fill, 50%), #ffffff1f var(--fill, 50%));
    }
    #p5-controls input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none; appearance: none;
      width: 16px; height: 16px; margin-top: -6px; border-radius: 50%;
      background: #fff; border: 3px solid #a078ff;
      box-shadow: 0 0 0 0 #a078ff40; transition: box-shadow .15s, transform .15s;
    }
    #p5-controls input[type=range]:hover::-webkit-slider-thumb { box-shadow: 0 0 0 5px #a078ff33; }
    #p5-controls input[type=range]:active::-webkit-slider-thumb { transform: scale(1.1); box-shadow: 0 0 0 7px #a078ff40; }
    #p5-controls input[type=range]:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 5px #a078ff59; }
    #p5-controls input[type=range]::-moz-range-track { height: 4px; border-radius: 999px; background: #ffffff1f; }
    #p5-controls input[type=range]::-moz-range-progress { height: 4px; border-radius: 999px; background: #a078ff; }
    #p5-controls input[type=range]::-moz-range-thumb {
      width: 10px; height: 10px; border-radius: 50%;
      background: #fff; border: 3px solid #a078ff; transition: box-shadow .15s;
    }
    #p5-controls input[type=range]:hover::-moz-range-thumb { box-shadow: 0 0 0 5px #a078ff33; }
    #p5-controls select {
      -webkit-appearance: none; appearance: none; padding-right: 28px; cursor: pointer;
      background: #ffffff0d url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5' fill='none' stroke='%23b4b1c6' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 9px center / 12px;
    }
    #p5-controls select option { background: #1d1d2b; }
    /* Checkboxes: a rounded box that fills violet with a white tick. */
    #p5-controls input[type=checkbox] {
      -webkit-appearance: none; appearance: none;
      display: inline-grid; place-content: center; flex: none;
      width: 16px; height: 16px; margin: 0 8px 0 0; vertical-align: -3px;
      background: #ffffff0d; border: 1.5px solid #ffffff40; border-radius: 5px;
      cursor: pointer; transition: background .15s, border-color .15s;
    }
    #p5-controls input[type=checkbox]:hover { border-color: #a078ff; }
    #p5-controls input[type=checkbox]:checked { background: #a078ff; border-color: #a078ff; }
    #p5-controls input[type=checkbox]:checked::after {
      content: ""; width: 8px; height: 4px; margin-top: -2px;
      border: 2px solid #fff; border-top: 0; border-right: 0; transform: rotate(-45deg);
    }
    /* Colour pickers: the colour as a rounded swatch in a field like the others. */
    #p5-controls input[type=color] {
      -webkit-appearance: none; appearance: none;
      width: 100%; height: 30px; margin: 0; padding: 3px;
      background: #ffffff0d; border: 1px solid #ffffff1f; border-radius: 8px; cursor: pointer;
    }
    #p5-controls input[type=color]:hover { border-color: #a078ff99; }
    #p5-controls input[type=color]::-webkit-color-swatch-wrapper { padding: 0; }
    #p5-controls input[type=color]::-webkit-color-swatch { border: 0; border-radius: 5px; }
    #p5-controls input[type=color]::-moz-color-swatch { border: 0; border-radius: 5px; }
    /* File pickers: the button like the panel's buttons, the file name muted. */
    #p5-controls input[type=file] { max-width: 100%; margin: 0; font: inherit; font-size: 12px; color: #8f8aa3; }
    #p5-controls input[type=file]::file-selector-button {
      margin-right: 10px; padding: 5px 10px; font: inherit; font-size: 14px; color: #d9d6e6; cursor: pointer;
      background: #ffffff0d; border: 1px solid #ffffff1f; border-radius: 8px;
    }
    #p5-controls input[type=file]::file-selector-button:hover { border-color: #a078ff99; }
    /* Scrollbars like the site's: a faint rail and a pill thumb, violet on hover. */
    ::-webkit-scrollbar { width: 12px; height: 12px; }
    ::-webkit-scrollbar-track { margin: 4px; background: #ffffff08; background-clip: padding-box; border: 4px solid transparent; border-radius: 999px; }
    ::-webkit-scrollbar-thumb { background: #ffffff2e; background-clip: padding-box; border: 3px solid transparent; border-radius: 999px; }
    ::-webkit-scrollbar-thumb:hover { background-color: #a078ffb3; }
    ::-webkit-scrollbar-thumb:active { background-color: #a078ff; }
    ::-webkit-scrollbar-corner { background: transparent; }
    @supports not selector(::-webkit-scrollbar) { * { scrollbar-width: thin; scrollbar-color: #ffffff2e transparent; } }
    #p5-controls label { cursor: pointer; }
    #p5-controls a { color: #a078ff; }
    /* The viewer's own controls (versions, settings), above the sketch's. */
    #p5-viewer { display: flex; flex-direction: column; gap: 16px; }
    #p5-viewer:not(:last-child) { padding-bottom: 16px; border-bottom: 1px solid #ffffff14; }
    .p5v-group { display: flex; flex-direction: column; gap: 6px; }
    .p5v-title { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #8f8aa3; }
    .p5v-choices { display: flex; flex-direction: column; gap: 4px; }
    #p5-controls .p5v-choice {
      display: flex; align-items: center; gap: 10px; width: 100%; text-align: left;
      background: transparent; border-color: transparent;
    }
    #p5-controls .p5v-choice::before {
      content: ""; flex: none; width: 8px; height: 8px; border-radius: 50%;
      border: 1.5px solid #ffffff40; transition: background .15s, border-color .15s;
    }
    #p5-controls .p5v-choice:hover { background: #ffffff0d; border-color: transparent; }
    #p5-controls .p5v-choice[aria-pressed=true] { color: #fff; background: #a078ff1f; border-color: #a078ff59; }
    #p5-controls .p5v-choice[aria-pressed=true]::before { background: #a078ff; border-color: #a078ff; }
    .p5v-toggle { display: flex; align-items: center; }
    .p5v-palettes { display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 6px; }
    #p5-controls .p5v-palette {
      display: flex; height: 24px; padding: 0; overflow: hidden;
      border: 2px solid transparent; border-radius: 7px; outline: 1px solid #ffffff1f; outline-offset: -1px;
    }
    #p5-controls .p5v-palette span { flex: 1; }
    #p5-controls .p5v-palette:hover { border-color: #a078ff80; }
    #p5-controls .p5v-palette[aria-pressed=true] { border-color: #a078ff; box-shadow: 0 0 0 3px #a078ff33; }
    #p5-controls .p5v-text input { width: 100%; }
    .p5v-hint { font-size: 12px; color: #8f8aa3; }
  `;
  document.head.append(style);

  const stage = Object.assign(document.createElement("div"), { id: "p5-stage" });
  const panel = Object.assign(document.createElement("aside"), { id: "p5-controls" });

  // --- the viewer's controls --------------------------------------------------------
  //
  // The /p5/ player calls p5Frame.setPanel() once the page has loaded, for a
  // sketch with versions or settings (src/lib/sketches.ts): they go at the top
  // of the panel, and picking one calls back into the player, which reloads
  // this page with the new choice in its URL.

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const group = (title, ...children) => el("div", { className: "p5v-group" }, el("div", { className: "p5v-title", textContent: title }), ...children);

  function optionControl(option, value, change) {
    if (option.type === "toggle") {
      const box = el("input", { type: "checkbox", checked: value === "true" });
      box.addEventListener("change", () => change(option.param, box.checked ? "true" : ""));
      return el("label", { className: "p5v-toggle" }, box, option.label);
    }
    if (option.type === "palette") {
      const current = Number(value || 0);
      const swatches = option.palettes.map((colors, i) => {
        const button = el("button", { type: "button", className: "p5v-palette", title: `Palette ${i + 1}` });
        button.setAttribute("aria-pressed", String(i === current));
        button.setAttribute("aria-label", `Palette ${i + 1}`);
        button.append(...colors.map((color) => el("span", { style: `background:${color}` })));
        button.addEventListener("click", () => change(option.param, i === 0 ? "" : String(i)));
        return button;
      });
      return group(option.label, el("div", { className: "p5v-palettes" }, ...swatches));
    }
    // Text: applied on Enter or on leaving the field, not on every key (each change reloads the sketch).
    const input = el("input", { type: "text", value: value ?? "", placeholder: option.placeholder ?? "", spellcheck: false });
    input.addEventListener("change", () => change(option.param, input.value.trim()));
    return el("label", { className: "p5v-group p5v-text" }, el("span", { className: "p5v-title", textContent: option.label }), input);
  }

  window.p5Frame = {
    setPanel({ versions, options }) {
      document.getElementById("p5-viewer")?.remove();
      const section = el("section", { id: "p5-viewer" });
      if (versions) {
        const buttons = versions.items.map((version) => {
          const button = el("button", { type: "button", className: "p5v-choice", textContent: version.name });
          button.setAttribute("aria-pressed", String(version.id === versions.current));
          button.addEventListener("click", () => versions.pick(version.id));
          return button;
        });
        section.append(group("Version", el("div", { className: "p5v-choices" }, ...buttons)));
      }
      for (const option of options?.items ?? []) {
        section.append(optionControl(option, options.values[option.param], options.change));
      }
      panel.prepend(section);
      if (!panel.isConnected) document.body.prepend(stage, panel);
    },
  };

  const visible = (el) => getComputedStyle(el).display !== "none";
  // The sketch's canvases: the visible ones (createGraphics() adds hidden ones).
  // Usually one; a page running several sketches has one each, stacked.
  const canvases = () => [...stage.querySelectorAll("canvas")].filter(visible);
  /** Worth a panel: text or a control, not an empty <div> or <main> from the page. */
  const hasContent = (el) =>
    visible(el) && (el.textContent.trim() !== "" || el.querySelector("input, select, button, textarea, img, a, video"));

  // p5 adds what the sketch creates to <body>: anything holding a canvas (in
  // p5 1.x a <main>) to the stage, anything else visible to the panel. The
  // page's own <main> may still be empty when first seen: it moves to the
  // stage once p5 has put the canvas in it.
  function adopt() {
    if (!stage.isConnected) document.body.prepend(stage, panel);
    for (const el of [...document.body.children, ...panel.children]) {
      if (el === stage || el === panel || ["SCRIPT", "STYLE", "LINK"].includes(el.tagName)) continue;
      if (el.tagName === "CANVAS" || el.querySelector("canvas")) stage.append(el);
      else if (el.parentElement === document.body && visible(el)) panel.append(el);
    }
    document.body.classList.toggle("has-controls", [...panel.children].some(hasContent));
  }

  /** What p5 really draws this canvas at (sharpen() and the sketch itself may change it). */
  function density(canvas) {
    try {
      if (canvas.__p5) return canvas.__p5.pixelDensity() || 1;
      if (typeof window.pixelDensity === "function") return window.pixelDensity() || 1;
    } catch {}
    return window.devicePixelRatio || 1;
  }

  /** Scales the canvases, one above the other, by the same factor to fill the stage. */
  function fit() {
    const sizes = canvases().map((canvas) => {
      const d = density(canvas);
      return { canvas, width: canvas.width / d, height: canvas.height / d };
    });
    if (sizes.length === 0) return;
    const width = Math.max(...sizes.map((s) => s.width));
    const height = sizes.reduce((sum, s) => sum + s.height, 0);
    const scale = Math.min(stage.clientWidth / width, stage.clientHeight / height);
    if (!(scale > 0)) return;
    for (const { canvas, width, height } of sizes) {
      const w = `${Math.floor(width * scale)}px`;
      const h = `${Math.floor(height * scale)}px`;
      if (canvas.style.width !== w) canvas.style.width = w;
      if (canvas.style.height !== h) canvas.style.height = h;
    }
  }

  /**
   * How far along each slider is, for the violet part of its rail. Every frame
   * rather than on input, since a sketch can also move a slider with .value().
   */
  function fillSliders() {
    for (const slider of panel.querySelectorAll("input[type=range]")) {
      const min = Number(slider.min || 0);
      const max = Number(slider.max || 100);
      const fill = `${max > min ? ((Number(slider.value) - min) / (max - min)) * 100 : 0}%`;
      if (slider.style.getPropertyValue("--fill") !== fill) slider.style.setProperty("--fill", fill);
    }
  }

  // Every frame, so it follows resizeCanvas(), new controls and the window
  // alike: a few reads, and the page is written only when something changed.
  function tick() {
    if (document.body) {
      adopt();
      fit();
      fillSliders();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
