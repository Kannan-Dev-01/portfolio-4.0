// One constellation per project. Points are positions inside the constellation's square box
// (0 = left/top, 1 = right/bottom); edges join two points by their index.
// Each shape hints at the project's pixel picture: a cross, a coin, a drop, a speech bubble, a window.

export interface Constellation {
  points: [number, number][];
  edges: [number, number][];
}

function ring(count: number, radius: number): [number, number][] {
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    return [0.5 + Math.cos(angle) * radius, 0.5 + Math.sin(angle) * radius] as [number, number];
  });
}

export const CONSTELLATIONS: Record<string, Constellation> = {
  // Clinic suite: a cross, with one loose star beside it
  clinic: {
    points: [
      [0.5, 0.1],
      [0.5, 0.5],
      [0.5, 0.9],
      [0.1, 0.5],
      [0.9, 0.5],
      [0.82, 0.16],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },

  // KanakX: a coin, a ring of seven stars round a centre star
  kanakx: {
    points: [...ring(7, 0.4), [0.5, 0.5]],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 0],
    ],
  },

  // Nenai: a drop
  nenai: {
    points: [
      [0.5, 0.08],
      [0.36, 0.38],
      [0.64, 0.38],
      [0.24, 0.64],
      [0.76, 0.64],
      [0.5, 0.9],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 5],
    ],
  },

  // VIYU: a speech bubble
  viyu: {
    points: [
      [0.12, 0.18],
      [0.88, 0.18],
      [0.88, 0.62],
      [0.42, 0.62],
      [0.22, 0.86],
      [0.26, 0.62],
      [0.12, 0.62],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 0],
    ],
  },

  // Company websites: a browser window
  sites: {
    points: [
      [0.1, 0.18],
      [0.9, 0.18],
      [0.9, 0.82],
      [0.1, 0.82],
      [0.1, 0.36],
      [0.9, 0.36],
    ],
    edges: [
      [0, 1],
      [1, 5],
      [5, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [4, 5],
    ],
  },
};
