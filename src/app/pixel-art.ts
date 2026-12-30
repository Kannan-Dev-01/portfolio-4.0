// Small pixel pictures that the particles gather into, one per section or project.
// Each row is a string; every character is one pixel and '.' is empty.
// Rows of different lengths are centred, so a picture can be drawn without padding.

export type RGB = [number, number, number];

export const PALETTE: Record<string, string> = {
  w: '#eefcf9', // white
  t: '#2dd4bf', // teal
  m: '#99f0e0', // mint
  d: '#0f5f58', // deep teal
  l: '#c6f36b', // lime
  p: '#f78fc4', // pink
  y: '#fde68a', // soft yellow
  o: '#f5b544', // amber
  b: '#7cc8f8', // sky
  r: '#fb7185', // red
  g: '#5d8a86', // grey green
};

const PICTURES: Record<string, string[]> = {
  // Home: a laptop showing </>
  laptop: [
    'gggggggggggggggggg',
    'gddddddddddddddddg',
    'gddddtddddpdtddddg',
    'gdddtddddpdddtdddg',
    'gddtddddpdddddtddg',
    'gdddtddpdddddtdddg',
    'gddddtpdddddtddddg',
    'gddddddddddddddddg',
    'gddlllllldddmmmddg',
    'gddddddddddddddddg',
    'gggggggggggggggggg',
    'mmmmmmmmmmmmmmmmmmmmmm',
    'gggggggggggggggggggg',
  ],

  // Experience: a briefcase
  briefcase: [
    'gggggg',
    'g....g',
    'mmmmmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmmmmm',
    'ddddddddwwdddddddd',
    'mmmmmmmmwwmmmmmmmm',
    'mmmmmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmmmmm',
    'mmmmmmmmmmmmmmmmmm',
  ],

  // Clinic suite: a clinic with a red cross sign
  clinic: [
    'wwwwww',
    'wwrrww',
    'wrrrrw',
    'wwrrww',
    'wwwwww',
    'g',
    'tttttttttttttttt',
    'tyyttyyttyyttyyt',
    'tyyttyyttyyttyyt',
    'tttttttttttttttt',
    'tyyttyyttyyttyyt',
    'tyyttyyttyyttyyt',
    'tttttttttttttttt',
    'tyyttttwwttttyyt',
    'tyyttttwwttttyyt',
    'ttttttwwwwtttttt',
    'gggggggggggggggggggg',
  ],

  // KanakX: a rupee coin
  coin: [
    '....oooooo....',
    '..ooyyyyyyoo..',
    '.oyyyyyyyyyyo.',
    '.oyddddddddyo.',
    'oyyyyyyyyddyyo',
    'oyyddddddddyyo',
    'oyyyyyyyyddyyo',
    'oyyyddddddyyyo',
    'oyyyyddyyyyyyo',
    'oyyyyyddyyyyyo',
    '.oyyyyyddyyyo.',
    '.oyyyyyyddyyo.',
    '..ooyyyyyyoo..',
    '....oooooo....',
  ],

  // Nenai: an eye-drop bottle and a drop
  drops: [
    '.....ww.....',
    '.....ww...b.',
    '....pppp.bbb',
    '....pppp.bbb',
    '...pppppp.b.',
    '..wwwwwwww..',
    '..wbbbbbbw..',
    '..wbbbbbbw..',
    '..wbwwwwbw..',
    '..wbwwwwbw..',
    '..wbbbbbbw..',
    '..wbbbbbbw..',
    '..wwwwwwww..',
  ],

  // VIYU: a chat bubble
  chat: [
    '..tttttttttttttt..',
    '.tttttttttttttttt.',
    'tttttttttttttttttt',
    'tttttttttttttttttt',
    'tttwwtttwwtttwwttt',
    'tttwwtttwwtttwwttt',
    'tttttttttttttttttt',
    'tttttttttttttttttt',
    '.tttttttttttttttt.',
    '..tttttttttttttt..',
    '...ttt............',
    '..tt..............',
    '.t................',
  ],

  // Company websites: a browser window
  browser: [
    'gggggggggggggggggggg',
    'grylggggwwwwwwwwwggg',
    'gggggggggggggggggggg',
    'gddddddddddddddddddg',
    'gdppppppdddbbbbbbbdg',
    'gdppppppdddddddddddg',
    'gdppppppdddbbbbbdddg',
    'gdppppppdddddddddddg',
    'gddddddddddddddddddg',
    'gdmmmmddmmmmddmmmmdg',
    'gdmmmmddmmmmddmmmmdg',
    'gddddddddddddddddddg',
    'gggggggggggggggggggg',
  ],

  // Skills: a light bulb
  bulb: [
    '...yyyyyy...',
    '..yyyyyyyy..',
    '.yyyywwyyyy.',
    '.yyywyyyyyy.',
    '.yyyyyyyyyy.',
    '.yyyyyyyyyy.',
    '..yyyyyyyy..',
    '...yyyyyy...',
    '....oooo....',
    '...gggggg...',
    '....gggg....',
    '...gggggg...',
    '....gggg....',
  ],

  // Contact: an envelope with a stamp
  envelope: [
    'wwwwwwwwwwwwwwwwwwww',
    'wtwwwwwwwwwwwwwwwwtw',
    'wwtwwwwwwwwwwwwwwtww',
    'wwwtwwwwwwwwwwwwtwww',
    'wwwwtwwwwwwwwwwtwwww',
    'wwwwwtwwwwwwwwtwwwww',
    'wwwwwwttwwwwttwwwwww',
    'wwwwwwwwttttwwwwwwww',
    'wwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwppwww',
    'wwwwwwwwwwwwwwwppwww',
    'wwwwwwwwwwwwwwwwwwww',
  ],
};

export interface Cell {
  x: number;
  y: number;
  rgb: RGB;
}

export interface Art {
  cols: number;
  rows: number;
  cells: Cell[];
}

function toRgb(hex: string): RGB {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function build(rows: string[]): Art {
  const cols = Math.max(...rows.map((r) => r.length));
  const cells: Cell[] = [];
  rows.forEach((row, y) => {
    const offset = Math.floor((cols - row.length) / 2);
    [...row].forEach((ch, i) => {
      const hex = PALETTE[ch];
      if (hex) cells.push({ x: i + offset, y, rgb: toRgb(hex) });
    });
  });
  return { cols, rows: rows.length, cells };
}

export const PICTURE_ROWS = PICTURES;

export const ART: Record<string, Art> = Object.fromEntries(
  Object.entries(PICTURES).map(([key, rows]) => [key, build(rows)]),
);

/** The largest picture, in filled pixels; the particle pool is sized from it. */
export const MAX_CELLS = Math.max(...Object.values(ART).map((a) => a.cells.length));
