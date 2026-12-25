import {
  altaz,
  angleBetween,
  galacticToEquatorial,
  moon,
  moonPhase,
  planet,
  signOf,
  sun,
  type AltAz,
  type MoonPhase,
  type Sign,
  type Wanderer,
} from './sky-math';
import type { Place } from './place';
import { rng } from './svg';

export const CALIFORNIA: Place = { lat: 36.8, lon: -119.4 };

export type HeavenId = 'moon' | 'mercury' | 'venus' | 'sun' | 'mars' | 'jupiter' | 'saturn';
export type FigureId =
  | 'orion'
  | 'dipper'
  | 'pleiades'
  | 'dogstar'
  | 'scorpion'
  | 'swan'
  | 'weaver'
  | 'lion'
  | 'bull'
  | 'twins'
  | 'queen'
  | 'herdsman'
  | 'chained'
  | 'archer'
  | 'ram'
  | 'crab'
  | 'maiden'
  | 'scales'
  | 'goatfish'
  | 'waterbearer'
  | 'fishes'
  | 'southernfish'
  | 'whale'
  | 'river'
  | 'dolphin'
  | 'crow'
  | 'polestar'
  | 'dragon'
  | 'crown'
  | 'kneeler'
  | 'serpentbearer'
  | 'berenice'
  | 'hero'
  | 'horse'
  | 'charioteer'
  | 'littlecloud';
export type LightId = HeavenId | FigureId | 'milkyway' | 'falling';

export const HEAVENS: HeavenId[] = ['moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn'];
export const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'] as const;

interface Figure {
  stars: Array<[ra: number, dec: number]>;
  lines: Array<[number, number]>;
  center: number;
}

export const FIGURES: Record<FigureId, Figure> = {
  orion: {
    stars: [
      [88.79, 7.41],
      [81.28, 6.35],
      [83.0, -0.3],
      [84.05, -1.2],
      [85.19, -1.94],
      [86.94, -9.67],
      [78.63, -8.2],
    ],
    lines: [
      [0, 1],
      [0, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 6],
    ],
    center: 3,
  },
  dipper: {
    stars: [
      [165.93, 61.75],
      [165.46, 56.38],
      [178.46, 53.69],
      [183.86, 57.03],
      [193.51, 55.96],
      [200.98, 54.93],
      [206.89, 49.31],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
    center: 3,
  },
  pleiades: {
    stars: [
      [56.87, 24.11],
      [57.29, 24.05],
      [56.22, 24.11],
      [56.46, 24.37],
      [56.58, 23.95],
      [56.3, 24.47],
    ],
    lines: [],
    center: 0,
  },
  dogstar: {
    stars: [
      [101.29, -16.72],
      [95.68, -17.96],
      [107.1, -26.39],
      [104.66, -28.97],
      [111.02, -29.3],
      [95.08, -30.06],
    ],
    lines: [
      [0, 1],
      [0, 2],
      [2, 3],
      [2, 4],
      [3, 5],
    ],
    center: 0,
  },
  scorpion: {
    stars: [
      [247.35, -26.43],
      [241.36, -19.81],
      [240.08, -22.62],
      [239.71, -26.11],
      [245.3, -25.59],
      [248.97, -28.22],
      [252.54, -34.29],
      [252.97, -38.05],
      [254.66, -42.36],
      [258.04, -43.24],
      [264.33, -43.0],
      [265.62, -39.03],
      [263.4, -37.1],
    ],
    lines: [
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 0],
      [0, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
    ],
    center: 0,
  },
  swan: {
    stars: [
      [310.36, 45.28],
      [305.56, 40.26],
      [311.55, 33.97],
      [296.24, 45.13],
      [292.68, 27.96],
      [299.08, 35.08],
    ],
    lines: [
      [0, 1],
      [1, 5],
      [5, 4],
      [3, 1],
      [1, 2],
    ],
    center: 1,
  },
  weaver: {
    stars: [
      [279.23, 38.78],
      [281.19, 37.61],
      [283.63, 36.9],
      [284.74, 32.69],
      [282.52, 33.36],
      [297.7, 8.87],
      [296.57, 10.61],
      [298.83, 6.41],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
      [6, 5],
      [5, 7],
    ],
    center: 0,
  },
  lion: {
    stars: [
      [152.09, 11.97],
      [151.83, 16.76],
      [154.99, 19.84],
      [154.17, 23.42],
      [148.19, 26.01],
      [146.46, 23.77],
      [168.53, 20.52],
      [168.56, 15.43],
      [177.27, 14.57],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 6],
      [6, 8],
      [8, 7],
      [7, 0],
    ],
    center: 0,
  },
  bull: {
    stars: [
      [68.98, 16.51],
      [81.57, 28.61],
      [84.41, 21.14],
      [64.95, 15.63],
      [65.73, 17.54],
      [67.15, 19.18],
      [67.17, 15.87],
    ],
    lines: [
      [3, 4],
      [4, 5],
      [5, 1],
      [3, 6],
      [6, 0],
      [0, 2],
    ],
    center: 0,
  },
  twins: {
    stars: [
      [113.65, 31.89],
      [116.33, 28.03],
      [100.98, 25.13],
      [95.74, 22.51],
      [110.03, 21.98],
      [99.43, 16.4],
    ],
    lines: [
      [0, 1],
      [0, 2],
      [2, 3],
      [1, 4],
      [4, 5],
    ],
    center: 0,
  },
  queen: {
    stars: [
      [2.29, 59.15],
      [10.13, 56.54],
      [14.18, 60.72],
      [21.45, 60.24],
      [28.6, 63.67],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    center: 2,
  },
  herdsman: {
    stars: [
      [213.92, 19.18],
      [217.96, 30.37],
      [218.02, 38.31],
      [225.49, 40.39],
      [228.88, 33.32],
      [221.25, 27.07],
      [208.67, 18.4],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [0, 6],
    ],
    center: 0,
  },
  chained: {
    stars: [
      [2.1, 29.09],
      [9.83, 30.86],
      [17.43, 35.62],
      [30.97, 42.33],
      [14.19, 38.5],
      [12.45, 41.08],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
    ],
    center: 2,
  },
  archer: {
    stars: [
      [276.04, -34.38],
      [275.25, -29.83],
      [276.99, -25.42],
      [283.82, -26.3],
      [285.65, -29.88],
      [271.45, -30.42],
      [281.41, -26.99],
      [286.74, -27.67],
    ],
    lines: [
      [5, 1],
      [1, 0],
      [0, 5],
      [1, 2],
      [2, 6],
      [6, 1],
      [6, 3],
      [3, 7],
      [7, 4],
      [4, 6],
      [4, 0],
    ],
    center: 6,
  },
  ram: {
    stars: [
      [31.79, 23.46],
      [28.66, 20.81],
      [28.38, 19.29],
      [42.5, 27.26],
    ],
    lines: [
      [2, 1],
      [1, 0],
      [0, 3],
    ],
    center: 0,
  },
  crab: {
    stars: [
      [130.1, 19.98],
      [130.82, 21.47],
      [131.17, 18.15],
      [134.62, 11.86],
      [124.13, 9.19],
      [131.67, 28.76],
    ],
    lines: [
      [4, 2],
      [2, 3],
      [2, 1],
      [1, 5],
    ],
    center: 0,
  },
  maiden: {
    stars: [
      [201.3, -11.16],
      [190.42, -1.45],
      [195.54, 10.96],
      [193.9, 3.4],
      [177.67, 1.76],
      [184.98, -0.67],
      [203.67, -0.6],
    ],
    lines: [
      [4, 5],
      [5, 1],
      [1, 3],
      [3, 2],
      [1, 0],
      [3, 6],
      [6, 0],
    ],
    center: 0,
  },
  scales: {
    stars: [
      [222.72, -16.04],
      [229.25, -9.38],
      [233.88, -14.79],
      [226.02, -25.28],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 3],
    ],
    center: 1,
  },
  goatfish: {
    stars: [
      [304.51, -12.54],
      [305.25, -14.78],
      [311.52, -25.27],
      [312.96, -26.92],
      [321.67, -22.41],
      [326.76, -16.13],
      [325.02, -16.66],
      [316.49, -17.23],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
    center: 5,
  },
  waterbearer: {
    stars: [
      [322.89, -5.57],
      [331.45, -0.32],
      [335.41, -1.39],
      [337.21, -0.02],
      [336.32, 1.38],
      [338.84, -0.12],
      [334.21, -7.78],
      [343.15, -7.58],
      [343.66, -15.82],
      [311.92, -9.5],
    ],
    lines: [
      [9, 0],
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 5],
      [3, 4],
      [1, 6],
      [6, 7],
      [7, 8],
    ],
    center: 0,
  },
  fishes: {
    stars: [
      [30.51, 2.76],
      [26.35, 9.16],
      [22.87, 15.35],
      [15.74, 7.89],
      [12.17, 7.59],
      [359.83, 6.86],
      [354.99, 5.63],
      [351.99, 6.38],
      [349.29, 3.28],
      [351.73, 1.26],
    ],
    lines: [
      [0, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 6],
      [0, 1],
      [1, 2],
    ],
    center: 0,
  },
  southernfish: {
    stars: [
      [344.41, -29.62],
      [343.99, -32.54],
      [343.13, -32.88],
      [337.88, -32.35],
      [332.1, -32.99],
      [326.24, -33.03],
      [326.93, -30.9],
      [340.16, -27.04],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
    center: 0,
  },
  whale: {
    stars: [
      [10.9, -17.99],
      [4.86, -8.82],
      [17.15, -10.18],
      [21.01, -8.18],
      [27.87, -10.34],
      [26.02, -15.94],
      [34.84, -2.98],
      [39.87, 0.33],
      [40.83, 3.24],
      [45.57, 4.09],
    ],
    lines: [
      [1, 0],
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [4, 6],
      [6, 7],
      [7, 8],
      [8, 9],
    ],
    center: 0,
  },
  river: {
    stars: [
      [76.96, -5.09],
      [71.38, -3.25],
      [69.08, -3.35],
      [62.97, -6.84],
      [59.51, -13.51],
      [55.81, -9.76],
      [53.23, -9.46],
      [44.11, -8.9],
      [49.88, -21.76],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
    ],
    center: 4,
  },
  dolphin: {
    stars: [
      [309.39, 14.6],
      [309.91, 15.91],
      [311.66, 16.12],
      [310.86, 15.07],
      [308.3, 11.3],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
    ],
    center: 0,
  },
  crow: {
    stars: [
      [183.95, -17.54],
      [187.47, -16.52],
      [188.6, -23.4],
      [182.53, -22.62],
      [164.94, -18.3],
      [167.91, -22.83],
      [171.22, -17.68],
      [169.84, -14.78],
      [178.23, -33.91],
      [199.73, -23.17],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [8, 9],
    ],
    center: 0,
  },
  polestar: {
    stars: [
      [37.95, 89.26],
      [263.05, 86.59],
      [251.49, 82.04],
      [236.01, 77.79],
      [222.68, 74.16],
      [230.18, 71.83],
      [244.38, 75.76],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
    center: 0,
  },
  dragon: {
    stars: [
      [269.15, 51.49],
      [262.61, 52.3],
      [263.04, 55.18],
      [268.38, 56.87],
      [288.14, 67.66],
      [257.2, 65.71],
      [246.0, 61.51],
      [231.23, 58.97],
      [211.1, 64.38],
      [172.85, 69.33],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
    ],
    center: 8,
  },
  crown: {
    stars: [
      [233.23, 31.36],
      [231.96, 29.11],
      [233.67, 26.71],
      [235.69, 26.3],
      [237.4, 26.07],
      [239.4, 26.88],
      [240.36, 29.85],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
    center: 2,
  },
  kneeler: {
    stars: [
      [247.55, 21.49],
      [250.32, 31.6],
      [250.72, 38.92],
      [258.76, 36.81],
      [255.07, 30.93],
      [258.76, 24.84],
      [258.66, 14.39],
      [269.06, 37.25],
      [264.87, 46.01],
      [244.94, 46.31],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
      [4, 5],
      [5, 6],
      [3, 7],
      [7, 8],
      [2, 9],
    ],
    center: 0,
  },
  serpentbearer: {
    stars: [
      [263.73, 12.56],
      [254.42, 9.38],
      [243.59, -3.69],
      [244.58, -4.69],
      [249.29, -10.57],
      [257.59, -15.72],
      [265.87, 4.57],
      [260.5, -25.0],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 0],
      [5, 7],
    ],
    center: 0,
  },
  berenice: {
    stars: [
      [197.5, 17.53],
      [197.97, 27.88],
      [186.73, 28.27],
    ],
    lines: [
      [0, 1],
      [1, 2],
    ],
    center: 1,
  },
  hero: {
    stars: [
      [51.08, 49.86],
      [47.04, 40.96],
      [46.2, 53.51],
      [55.73, 47.79],
      [59.46, 40.01],
      [58.53, 31.88],
      [42.67, 55.9],
    ],
    lines: [
      [6, 2],
      [2, 0],
      [0, 3],
      [3, 4],
      [4, 5],
      [0, 1],
    ],
    center: 1,
  },
  horse: {
    stars: [
      [346.19, 15.21],
      [345.94, 28.08],
      [2.1, 29.09],
      [3.31, 15.18],
      [340.37, 10.83],
      [332.55, 6.2],
      [326.05, 9.88],
      [340.75, 30.22],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 5],
      [5, 6],
      [1, 7],
    ],
    center: 0,
  },
  charioteer: {
    stars: [
      [79.17, 46.0],
      [89.88, 44.95],
      [89.93, 37.21],
      [81.57, 28.61],
      [74.25, 33.17],
      [75.49, 43.82],
      [75.62, 41.08],
      [76.63, 41.23],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [0, 5],
      [5, 6],
      [6, 7],
    ],
    center: 0,
  },
  littlecloud: {
    stars: [
      [10.68, 41.27],
      [14.19, 38.5],
      [17.43, 35.62],
    ],
    lines: [
      [2, 1],
      [1, 0],
    ],
    center: 0,
  },
};

interface Shower {
  ra: number;
  dec: number;
  from: [month: number, day: number];
  to: [month: number, day: number];
}

export const SHOWERS: Shower[] = [
  { ra: 48, dec: 58, from: [7, 17], to: [8, 24] },
  { ra: 112, dec: 33, from: [12, 4], to: [12, 20] },
];

const monthDay = (date: Date) => (date.getMonth() + 1) * 100 + date.getDate();

export function activeShower(date: Date): Shower | null {
  const md = monthDay(date);
  return SHOWERS.find((s) => md >= s.from[0] * 100 + s.from[1] && md <= s.to[0] * 100 + s.to[1]) ?? null;
}

const FIELD_STARS = (() => {
  const r = rng(99);
  return Array.from({ length: 300 }, () => ({
    ra: r() * 360,
    dec: (Math.asin(2 * r() - 1) * 180) / Math.PI,
    size: 0.4 + r() * r() * 1.5,
  }));
})();

const DARK = -12;
const TEN_MINUTES = 600000;
const STEPS_IN_A_DAY = 144;

const sunAltitude = (date: Date, { lat, lon }: Place): number => {
  const { ra, dec } = sun(date);
  return altaz(ra, dec, date, lat, lon).alt;
};

export function nightOf(date: Date, place: Place): Date {
  let darkest = { at: date, alt: sunAltitude(date, place) };
  for (let i = 0; darkest.alt > DARK && i < STEPS_IN_A_DAY; i++) {
    const at = new Date(date.getTime() + (i + 1) * TEN_MINUTES);
    const alt = sunAltitude(at, place);
    if (alt < darkest.alt) darkest = { at, alt };
  }
  return darkest.at;
}

export interface Light extends AltAz {
  id: LightId;
}

export interface NightSky {
  sign: Sign;
  sunLon: number;
  moon: MoonPhase;
  positions: Record<HeavenId, AltAz & { lon: number }>;
  lights: Light[];
  milkyWay: AltAz[];
  figureStars: AltAz[];
  fieldStars: Array<AltAz & { size: number }>;
}

const WANDERERS: Wanderer[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'];
const LOWEST_LIGHT = 2;
const RIVER_LIGHT_BELOW = 60;
const up = (aa: AltAz) => aa.alt > LOWEST_LIGHT;

export function nightSky(night: Date, { lat, lon }: Place): NightSky {
  const see = ({ ra, dec }: { ra: number; dec: number }) => altaz(ra, dec, night, lat, lon);
  const su = sun(night);
  const mo = moon(night);
  const positions = {
    sun: { lon: su.lon, ...see(su) },
    moon: { lon: mo.lon, ...see(mo) },
  } as NightSky['positions'];
  for (const name of WANDERERS) {
    const q = planet(name, night);
    positions[name] = { lon: q.lon, ...see(q) };
  }
  const lights: Light[] = HEAVENS.filter((id) => id !== 'sun' && up(positions[id])).map((id) => ({
    id,
    alt: positions[id].alt,
    az: positions[id].az,
  }));

  const figureStars: AltAz[] = [];
  for (const id of Object.keys(FIGURES) as FigureId[]) {
    const { stars, center } = FIGURES[id];
    const points = stars.map(([ra, dec]) => see({ ra, dec }));
    figureStars.push(...points.filter((aa) => aa.alt > 0));
    if (up(points[center]!)) lights.push({ id, ...points[center]! });
  }

  const river = Array.from({ length: 72 }, (_, i) => see(galacticToEquatorial(i * 5, 0))).filter((aa) => aa.alt > 0);
  const crest = river
    .filter((aa) => aa.alt < RIVER_LIGHT_BELOW)
    .reduce<AltAz | null>((best, aa) => (!best || aa.alt > best.alt ? aa : best), null);
  if (crest && crest.alt > 10) lights.push({ id: 'milkyway', ...crest });

  const shower = activeShower(night);
  if (shower && up(see(shower))) lights.push({ id: 'falling', ...see(shower) });

  return {
    sign: signOf(su.lon),
    sunLon: su.lon,
    moon: moonPhase(night),
    positions,
    lights,
    milkyWay: river,
    figureStars,
    fieldStars: FIELD_STARS.map(({ size, ...star }) => ({ size, ...see(star) })).filter((aa) => aa.alt > 0),
  };
}

export interface Horizon {
  width: number;
  top: number;
  bottom: number;
  facing: number;
}

export const facingFor = ({ lat }: Place): number => (lat >= 0 ? 180 : 0);

export function onScreen({ alt, az }: AltAz, { width, top, bottom, facing }: Horizon): [x: number, y: number] {
  const turn = (az - facing + 540) % 360;
  return [(turn / 360) * width, bottom - (alt / 90) * (bottom - top)];
}

export function keepApart(
  points: Array<[number, number]>,
  gap: number,
  { width, top, bottom }: Horizon,
): Array<[number, number]> {
  const out = points.map(([x, y]) => [x, y] as [number, number]);
  const inside = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
  for (let pass = 0; pass < 200; pass++) {
    let moved = false;
    for (let i = 0; i < out.length; i++)
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i]!;
        const b = out[j]!;
        const dx = b[0] - a[0] || 0.01;
        const dy = b[1] - a[1];
        const apart = Math.hypot(dx, dy);
        if (apart >= gap) continue;
        const push = (gap - apart) / 2 + 0.1;
        a[0] -= (dx / apart) * push;
        a[1] -= (dy / apart) * push;
        b[0] += (dx / apart) * push;
        b[1] += (dy / apart) * push;
        moved = true;
      }
    for (const p of out) {
      p[0] = inside(p[0], gap / 2, width - gap / 2);
      p[1] = inside(p[1], top, bottom);
    }
    if (!moved) break;
  }
  return out;
}

export function fullestView(xs: number[], view: number, width: number): number {
  let best = { left: Math.max(0, (width - view) / 2), count: 0 };
  for (const x of xs) {
    const left = Math.min(Math.max(0, x - 40), Math.max(0, width - view));
    const count = xs.filter((other) => other >= left + 24 && other <= left + view - 24).length;
    if (count > best.count) best = { left, count };
  }
  return best.left;
}

const COMPASS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];

export const compass = (az: number): string => COMPASS[Math.round(az / 45) % 8]!;

export interface HeavenStanding {
  id: HeavenId;
  sign: Sign;
  state: 'below the horizon' | 'with the Sun' | 'risen';
  phase?: string;
}

export function standings(sky: NightSky): HeavenStanding[] {
  return HEAVENS.map((id) => {
    const p = sky.positions[id];
    let state: HeavenStanding['state'] = p.alt > 0 ? 'risen' : 'below the horizon';
    if (id !== 'moon' && id !== 'sun' && angleBetween(p.lon, sky.sunLon) < 12) state = 'with the Sun';
    return id === 'moon'
      ? { id, sign: signOf(p.lon), state, phase: sky.moon.name }
      : { id, sign: signOf(p.lon), state };
  });
}
