const tau = Math.PI * 2;

type PixelField = (x: number, y: number) => number;
type Pattern = {
  label: string;
  duration: number;
  field: (angle: number) => PixelField;
};

function band(distance: number, width: number) {
  const ratio = distance / width;
  return Math.exp(-ratio * ratio);
}

function wave(value: number) {
  return .5 + .5 * Math.sin(value);
}

export const pixelPatterns = {
  liquid: {
    label: "Liquid",
    duration: 8000,
    field: (angle) => {
      const driftX = .11 * Math.sin(angle);
      const driftY = .045 * Math.cos(angle);
      return (x, y) => {
        const u = x + .16 * Math.sin(y * 7 + angle) + driftX;
        const v = y + .11 * Math.cos(x * 6 - angle) + driftY;
        const flow = .51 * Math.sin(u * 6 - v * 10)
          + .28 * Math.cos(v * 15 + u * 5)
          + .21 * Math.sin(v * 8 - u * 13 + angle);
        const core = Math.max(0, flow);
        const contour = band(flow + .09, .12) * .37;
        return .17 + core * .76 + contour;
      };
    },
  },
  rings: {
    label: "Rings",
    duration: 8000,
    field: (angle) => (x, y) => {
      const drift = .055 * Math.sin(angle);
      const breath = .05 * Math.cos(angle);
      const upperRadius = Math.hypot(x - .48 - drift, (y + .105) * 2.3);
      const lowerRadius = Math.hypot(x - .52 + drift, (1.10 - y) * 2.3);
      const upperRings = wave(upperRadius * 35 - breath * 35) ** 3;
      const lowerRings = wave(lowerRadius * 35 + breath * 35) ** 3;
      return Math.max(
        upperRings * band(upperRadius - .30, .36),
        lowerRings * band(lowerRadius - .31, .36),
      );
    },
  },
  edges: {
    label: "Edges",
    duration: 8000,
    field: (angle) => (x, y) => {
      const upper = .18 + .20 * x + .078 * Math.sin(x * 7 + angle) + .036 * Math.sin(x * 17 - angle);
      const side = .078 + .055 * Math.sin(y * 9 - angle) + .046 * Math.cos(y * 19 + angle);
      const corner = Math.hypot((1.08 - x) * 1.2, 1.16 - y);
      return Math.max(
        .94 * band(y - upper, .048),
        .70 * band(x - side, .067),
        band(corner - .36 - .055 * Math.cos(angle), .043),
      );
    },
  },
  corners: {
    label: "Corners",
    duration: 12000,
    field: (angle) => (x, y) => {
      const first = Math.max(x * 1.3, y * 1.6);
      const second = Math.max((1 - x) * 1.3, (1 - y) * 1.6);
      return Math.max(band(first - .105 - .075 * Math.sin(angle), .15),
        band(second - .13 + .075 * Math.sin(angle), .16)) * .97;
    },
  },
  ribbon: {
    label: "Ribbon",
    duration: 10400,
    field: (angle) => (x, y) => {
      const center = .14 + .74 * x + .14 * Math.sin(x * 6.3 - angle);
      const width = .055 + .03 * wave(x * 10 + angle);
      return .98 * band(y - center, width);
    },
  },
  arcs: {
    label: "Arcs",
    duration: 14200,
    field: (angle) => (x, y) => {
      const upper = Math.hypot((x - .79 - .13 * Math.sin(angle)) * 1.1, (y + .16) * 1.65);
      const lower = Math.hypot((x - .24 + .14 * Math.sin(angle)) * 1.1, (y - 1.26) * 1.55);
      return Math.max(.9 * band(upper - .65, .065), band(lower - .7, .09),
        .61 * band(lower - .84, .042));
    },
  },
  glow: {
    label: "Glow",
    duration: 15100,
    field: (angle) => {
      const centerX = .77 + .15 * Math.cos(angle);
      const centerY = .53 + .22 * Math.sin(angle);
      const size = .20 + .043 * Math.cos(angle * 2);
      return (x, y) => {
        const main = Math.hypot((x - centerX) * .8, (y - centerY) * 1.27);
        const echo = Math.hypot((x - .10) * 1.1, (y - .15) * 1.3);
        return Math.max(.95 * band(main, size), .46 * band(echo, .21));
      };
    },
  },
  signal: {
    label: "Signal",
    duration: 9000,
    field: (angle) => (x, y) => {
      const step = Math.floor(x * 25) / 25;
      const carrier = .69 + .12 * Math.sin(step * 13 - angle) + .08 * Math.sin(step * 32 + angle);
      const packet = wave(step * 18 - angle) ** 1.5;
      const main = band(y - carrier, .038) * (.45 + .53 * packet);
      const echo = band(y - carrier + .12, .023) * packet * .42;
      return Math.max(main, echo);
    },
  },
  sweep: {
    label: "Sweep",
    duration: 9400,
    field: (angle) => (x, y) => {
      const diagonal = .79 * x + .37 * y;
      const head = (angle / tau * 2 + .28) % 2 - .38;
      return Math.max(.99 * band(diagonal - head, .076),
        .58 * band(diagonal - head + .18, .115));
    },
  },
  tide: {
    label: "Tide",
    duration: 8000,
    field: (angle) => (x, y) => {
      const curl = Math.max(0, 1 - (x - .42 - .08 * Math.sin(angle)) ** 2 * 4);
      const crest = .92 - .25 * curl + .10 * Math.sin(x * 6 - angle);
      const swell = .10 + .037 * Math.cos(x * 7 + angle);
      const weight = .40 + .60 * band(x - .27 - .06 * Math.sin(angle), .44);
      const waterline = band(y - crest, swell) * weight;
      const undertow = band(y - crest - .087, .16) * weight * .76;
      return Math.max(waterline, undertow);
    },
  },
} satisfies Record<string, Pattern>;

export type PixelPattern = keyof typeof pixelPatterns;

export const chapterPatterns: readonly PixelPattern[] = [
  "tide", "liquid", "rings", "corners", "signal",
  "sweep", "ribbon", "glow", "arcs", "signal", "glow", "edges",
  "corners", "glow", "signal", "arcs", "edges",
  "sweep", "rings", "ribbon", "liquid", "tide",
];
