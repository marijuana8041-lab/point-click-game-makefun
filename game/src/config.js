// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on
// the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 560 };

export const STEP = 1 / 60;

export const MIRA = {
  width: 34,
  height: 86,
  walkSpeed: 170,
  startX: 620,
  startY: 560,
};

export const PALETTE = {
  skyTop: '#1c1440',
  skyMid: '#4b2a63',
  skyLow: '#c65f3c',
  horizon: '#f2a65e',
  seaDeep: '#1d3a5c',
  seaLight: '#3f6d8f',
  cliff: '#3a2f45',
  cliffLight: '#57455e',
  grass: '#3f5a34',
  grassLight: '#55703f',
  path: '#8a6f4d',
  pathLight: '#a8875f',
  cottageWall: '#d9c3a3',
  cottageRoof: '#8a4a3a',
  cottageDoor: '#5d3a24',
  windowGlow: '#ffd27a',
  lighthouseWhite: '#f2ead8',
  lighthouseRed: '#b8452f',
  lighthouseTop: '#2e2a33',
  lensGlow: '#ffe9a8',
  miraCoat: '#d94f3d',
  miraHair: '#3a2417',
  miraSkin: '#f2c9a0',
  catGrey: '#6b6f7a',
  catDark: '#4a4d57',
  panel: '#241d33',
  panelEdge: '#6b5a8a',
  text: '#f5eedd',
  muted: '#b9a8cc',
  accent: '#ffd27a',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';
