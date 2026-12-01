export const COLORS = {
  bg: '#F4F1EA',
  panel: '#FAF8F3',
  panelAlt: '#F0ECE2',
  ink: '#231F20',
  muted: '#8A847A',
  claude: '#D96850',
  claudeDark: '#B84D38',
  yellow: '#F5C74B',
  yellowSoft: '#FDF3D2',
  teal: '#5FB3A1',
  green: '#79C879',
  red: '#E05A5A',
  lavender: '#DCD6F2',
  lavenderWave: '#8579B8',
  pinkSoft: '#FCE6EE',
  blueSoft: '#DCF0FA',
  mintSoft: '#C8EFE0',
  purpleBg: '#8858B8',
  nightBg: '#25234A',
  ramenBg: '#F7E3A1',
};

export const FONT_HAND =
  "'Chalkboard SE', 'Comic Sans MS', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";
export const FONT_MONO =
  "'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace";

export const INK_BORDER = `2.5px solid ${COLORS.ink}`;
export const INK_SHADOW = '2px 3px 0px rgba(35, 31, 32, 0.14)';

/** 30s @ 30fps = 900 frames */
export const BEATS = {
  terminalEnd: 46,
  uiRevealEnd: 74,
  dragStart: 74,
  dragEnd: 162,
  cutStart: 162,
  cutSnip: 222,
  cutEnd: 268,
  transStart: 268,
  transEnd: 360,
  textStart: 360,
  undoStart: 422,
  undoEnd: 474,
  fxStart: 474,
  fxEnd: 615,
  beatStart: 615,
  beatEnd: 720,
  exportStart: 720,
  exportDone: 786,
  finaleStart: 816,
  total: 900,
} as const;
