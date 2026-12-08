import { getLuminance } from 'polished';

/**
 * Colours and fills for the series in a line graph.
 *
 * By default each series is a solid colour from a colourblind-checked
 * palette, and stacked bands are separated by a gap in the surface colour.
 * When the viewer asks for more contrast, or uses forced colours, each
 * series also gets a hatched texture, so neighbouring series differ in
 * more than colour.
 */

/**
 * Used when the host page defines no `--color-line-graph-x` variables.
 * Every colour has at least 3:1 contrast against white, and the order
 * matters: every neighbouring pair stays distinct under the common forms
 * of colour blindness as well as with full colour vision.
 */
const DEFAULT_LINE_GRAPH_COLORS = [
  '#2a78d6',
  '#eb6834',
  '#01a773',
  '#c6870c',
  '#dc7099',
  '#008300',
  '#6250d6',
  '#e34948'
];

/** Media query for viewers who need a non-colour way to tell series apart. */
const TEXTURE_QUERY = '(prefers-contrast: more), (forced-colors: active)';

/** Size in CSS pixels of one texture tile, and the gap between hatch lines. */
const TILE = 6;

/**
 * Whether the viewer's settings call for textured fills. Exported so the
 * graph can redraw when the setting changes.
 */
export const textureMediaQuery = (): MediaQueryList => {
  return globalThis.matchMedia(TEXTURE_QUERY);
};

/**
 * Draws one hatch tile for the series at `index`. The hatch direction
 * cycles through 45°, 135°, horizontal and vertical, so any four series in
 * a row are hatched differently. The lines are inked a step lighter or
 * darker than the fill so the texture stays quiet.
 */
const createTexture = (color: string, index: number) => {
  const ratio = Math.max(1, Math.round(globalThis.devicePixelRatio || 1));
  const size = TILE * ratio;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;

  const tileCtx = tile.getContext('2d');
  if (!tileCtx) {
    return null;
  }

  const ink =
    getLuminance(color) > 0.35
      ? 'rgba(0, 0, 0, 0.45)'
      : 'rgba(255, 255, 255, 0.55)';

  tileCtx.fillStyle = color;
  tileCtx.fillRect(0, 0, size, size);
  tileCtx.strokeStyle = ink;
  tileCtx.lineWidth = ratio;
  tileCtx.lineCap = 'square';

  const direction = index % 4;
  // Centred on a pixel boundary so straight lines stay crisp
  const middle = Math.floor(size / 2) + ratio / 2;
  tileCtx.beginPath();
  if (direction === 2) {
    tileCtx.moveTo(0, middle);
    tileCtx.lineTo(size, middle);
  } else if (direction === 3) {
    tileCtx.moveTo(middle, 0);
    tileCtx.lineTo(middle, size);
  } else {
    // Three strokes so the diagonal joins up seamlessly across tiles
    for (const offset of [-size, 0, size]) {
      if (direction === 1) {
        tileCtx.moveTo(offset, 0);
        tileCtx.lineTo(offset + size, size);
      } else {
        tileCtx.moveTo(offset, size);
        tileCtx.lineTo(offset + size, 0);
      }
    }
  }
  tileCtx.stroke();

  const pattern = tileCtx.createPattern(tile, 'repeat');
  if (!pattern) {
    return null;
  }
  // chart.js already scales its canvas by the device pixel ratio, so draw
  // the hi-res tile back at CSS size to keep the lines crisp.
  pattern.setTransform(new DOMMatrix().scale(1 / ratio));

  return {
    pattern,
    swatch: `${color} url("${tile.toDataURL()}") 0 0 / ${TILE}px ${TILE}px`
  };
};

export interface SeriesStyle {
  /** The series colour, used for its line. */
  color: string;
  /** The series fill: its colour, or a texture when one is needed. */
  fill: CanvasPattern | string;
  /** The fill as a CSS `background` value, for HTML swatches. */
  swatch: string;
}

/**
 * Builds the colour and fill for each series.
 *
 * `colors` holds the colours the host page defined, in order. When there
 * are more series than colours, the colours are reused. `textured` adds a
 * hatched texture to each fill (see `textureMediaQuery`).
 */
export const getSeriesStyles = (
  count: number,
  colors: string[],
  textured: boolean
): SeriesStyle[] => {
  const palette = colors.length > 0 ? colors : DEFAULT_LINE_GRAPH_COLORS;

  return Array.from({ length: count }, (_, index) => {
    const color = palette[index % palette.length];
    const texture = textured ? createTexture(color, index) : null;

    return {
      color,
      fill: texture?.pattern ?? color,
      swatch: texture?.swatch ?? color
    };
  });
};
